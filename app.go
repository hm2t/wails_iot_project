package main

import (
	"context"
	"encoding/json"
	"fmt"
	"strings"
	"sync"
	"time"

	"simple_wails/internal/config"
	"simple_wails/internal/database"
	"simple_wails/internal/mqtt"

	mqtt_paho "github.com/eclipse/paho.mqtt.golang"
	"github.com/wailsapp/wails/v2/pkg/runtime"
	"gorm.io/gorm"
)

// Frontend-facing data structures (Bindings)
type LightDevice struct {
	ID   string `json:"id"`
	Name string `json:"name"`
	Room string `json:"room"`
	IsOn bool   `json:"isOn"`
}

type SensorDevice struct {
	ID         string  `json:"id"`
	Name       string  `json:"name"`
	Room       string  `json:"room"`
	Value      float64 `json:"value"`
	Unit       string  `json:"unit"`
	Trend      string  `json:"trend"` // "up", "down", "stable"
	DeviceType string  `json:"deviceType"`
}

type AppState struct {
	Lights  []*LightDevice  `json:"lights"`
	Sensors []*SensorDevice `json:"sensors"`
	Rooms   []database.Room `json:"rooms"`
}

// App struct
type App struct {
	ctx        context.Context
	mqttClient *mqtt.Client
	cfg        *config.MqttConfig
	mu         sync.Mutex
	connectMu  sync.Mutex
}

// NewApp creates a new App application struct
func NewApp() *App {
	return &App{
		mqttClient: mqtt.NewClient(),
	}
}

// startup is called when the app starts.
func (a *App) startup(ctx context.Context) {
	a.ctx = ctx

	// 0. Resolve all paths relative to executable directory
	config.InitPaths()

	// 1. Initialize Database
	if err := database.InitDB(); err != nil {
		fmt.Printf("Database init failed: %v\n", err)
	}

	// Start background pruning worker
	database.StartPruningWorker(a.ctx)

	// 2. Load configuration
	cfg, err := config.LoadConfig()
	if err != nil {
		fmt.Printf("Config not found or invalid: %v\n", err)
		go func() {
			time.Sleep(1 * time.Second)
			runtime.EventsEmit(a.ctx, "config_missing", true)
		}()
	} else {
		a.cfg = cfg
		if cfg.AutoConnect {
			go a.connectAndSubscribe(cfg)
		}
	}
}

func (a *App) connectAndSubscribe(cfg *config.MqttConfig) error {
	a.connectMu.Lock()
	defer a.connectMu.Unlock()

	// 明确断开旧连接
	if a.mqttClient.IsConnected() {
		a.mqttClient.Disconnect()
	}

	runtime.EventsEmit(a.ctx, "mqtt_status_changed", "connecting")

	onConnect := func() {
		runtime.EventsEmit(a.ctx, "mqtt_status_changed", "connected")
		database.DB.Create(&database.OperationLog{
			Action: "Connect",
			Source: "SYSTEM",
			Detail: fmt.Sprintf("Connected to %s:%d", cfg.Address, cfg.Port),
		})
		
		// Subscribe to all device states
		topic := fmt.Sprintf("%s/+/+/+/state", cfg.System)
		a.mqttClient.Subscribe(topic, a.handleMqttMessage)
	}

	onLost := func(err error) {
		runtime.EventsEmit(a.ctx, "mqtt_status_changed", "disconnected")
		database.DB.Create(&database.OperationLog{
			Action: "Disconnect",
			Source: "SYSTEM",
			Detail: fmt.Sprintf("Connection lost: %v", err),
		})
	}

	err := a.mqttClient.Connect(cfg, onConnect, onLost)
	if err != nil {
		fmt.Printf("Connect failed: %v\n", err)
		runtime.EventsEmit(a.ctx, "mqtt_status_changed", "disconnected")
		return err
	}

	return nil
}

func (a *App) handleMqttMessage(_ mqtt_paho.Client, msg mqtt_paho.Message) {
	info, err := mqtt.ParseTopic(msg.Topic())
	if err != nil {
		return
	}

	var payload map[string]interface{}
	if err := json.Unmarshal(msg.Payload(), &payload); err != nil {
		payload = map[string]interface{}{"value": string(msg.Payload())}
	}

	a.mu.Lock()
	defer a.mu.Unlock()

	if info.Type == "light" {
		a.handleLightUpdate(info, payload)
	} else {
		a.handleSensorUpdate(info, payload)
	}
}

func (a *App) handleLightUpdate(info *mqtt.TopicInfo, payload map[string]interface{}) {
	isOn := false
	if val, ok := payload["isOn"].(bool); ok {
		isOn = val
	} else if val, ok := payload["value"].(string); ok {
		isOn = val == "ON" || val == "true" || val == "1"
	}

	var device database.Device
	result := database.DB.Where("id = ?", info.ID).First(&device)

	if result.Error != nil {

			// Skip re-creation if device is in blacklist
			var count int64
			database.DB.Model(&database.BlacklistEntry{}).Where("id = ?", info.ID).Count(&count)
			if count > 0 {
				return
			}


		// Discover new device
		device = database.Device{
			ID:   info.ID,
			Name: info.ID,
			Room: info.Location,
			Type: "light",
			IsOn: isOn,
		}
		database.DB.Create(&device)
		runtime.EventsEmit(a.ctx, "device_discovered", map[string]interface{}{
			"type": "light",
			"data": device,
		})
	} else {
		// Log if state changed physically
		if device.IsOn != isOn {
			database.DB.Create(&database.OperationLog{
				DeviceID: info.ID,
				Action:   "StateChange",
				Source:   "DEVICE",
				Detail:   fmt.Sprintf("Hardware switch turned %s", map[bool]string{true: "ON", false: "OFF"}[isOn]),
			})
		}

		// Update existing
		device.IsOn = isOn
		database.DB.Save(&device)
		runtime.EventsEmit(a.ctx, "device_update", map[string]interface{}{
			"type": "light",
			"data": LightDevice{ID: device.ID, Name: device.Name, Room: device.Room, IsOn: device.IsOn},
		})
	}
}

func (a *App) handleSensorUpdate(info *mqtt.TopicInfo, payload map[string]interface{}) {
	value := 0.0
	if val, ok := payload["value"].(float64); ok {
		value = val
	} else if val, ok := payload["value"].(string); ok {
		fmt.Sscanf(val, "%f", &value)
	}

	var device database.Device
	result := database.DB.Where("id = ?", info.ID).First(&device)

	if result.Error != nil {

			// Skip re-creation if device is in blacklist
			var count int64
			database.DB.Model(&database.BlacklistEntry{}).Where("id = ?", info.ID).Count(&count)
			if count > 0 {
				return
			}


		unit := "℃"
		if strings.Contains(info.Type, "hum") {
			unit = "%"
		}
		device = database.Device{
			ID:        info.ID,
			Name:      info.ID,
			Room:      info.Location,
			Type:      info.Type,
			LastValue: value,
			Unit:      unit,
			Trend:     "stable",
		}
		database.DB.Create(&device)
		runtime.EventsEmit(a.ctx, "device_discovered", map[string]interface{}{
			"type": "sensor",
			"data": SensorDevice{ID: device.ID, Name: device.Name, Room: device.Room, Value: device.LastValue, Unit: device.Unit, Trend: device.Trend, DeviceType: device.Type},
		})
	} else {
		if value > device.LastValue {
			device.Trend = "up"
		} else if value < device.LastValue {
			device.Trend = "down"
		} else {
			device.Trend = "stable"
		}
		device.LastValue = value
		database.DB.Save(&device)
		runtime.EventsEmit(a.ctx, "device_update", map[string]interface{}{
			"type": "sensor",
			"data": SensorDevice{ID: device.ID, Name: device.Name, Room: device.Room, Value: device.LastValue, Unit: device.Unit, Trend: device.Trend, DeviceType: device.Type},
		})
	}

	// Log sensor value
	database.DB.Create(&database.SensorLog{
		DeviceID: info.ID,
		Value:    value,
	})
}

// GetInitialState returns the current state of all devices from DB
func (a *App) GetInitialState() AppState {
	var lights []*LightDevice
	var sensors []*SensorDevice

	var dbDevices []database.Device
	database.DB.Find(&dbDevices)

	for _, d := range dbDevices {
		if d.Type == "light" {
			lights = append(lights, &LightDevice{
				ID:   d.ID,
				Name: d.Name,
				Room: d.Room,
				IsOn: d.IsOn,
			})
		} else {
			sensors = append(sensors, &SensorDevice{
				ID:         d.ID,
				Name:       d.Name,
				Room:       d.Room,
				Value:      d.LastValue,
				Unit:       d.Unit,
				Trend:      d.Trend,
				DeviceType: d.Type,
			})
		}
	}

	var rooms []database.Room
	database.DB.Find(&rooms)

	return AppState{
		Lights:  lights,
		Sensors: sensors,
		Rooms:   rooms,
	}
}

// UpdateRoomAlias sets a new alias for a room location
func (a *App) UpdateRoomAlias(location string, alias string) error {
	var room database.Room
	result := database.DB.Where("location = ?", location).First(&room)
	if result.Error != nil {
		room = database.Room{
			Location: location,
			Alias:    alias,
		}
		return database.DB.Create(&room).Error
	}
	room.Alias = alias
	return database.DB.Save(&room).Error
}

// UpdateDeviceName sets a new alias for a device
func (a *App) UpdateDeviceName(id string, name string) error {
	var device database.Device
	if err := database.DB.Where("id = ?", id).First(&device).Error; err != nil {
		return err
	}
	device.Name = name
	return database.DB.Save(&device).Error
}

// UpdateDeviceUnit sets a new unit for a sensor device
func (a *App) UpdateDeviceUnit(id string, unit string) error {
	var device database.Device
	if err := database.DB.Where("id = ?", id).First(&device).Error; err != nil {
		return err
	}
	device.Unit = unit
	return database.DB.Save(&device).Error
}

// DeleteDevice removes a device and all its associated logs from the database
func (a *App) DeleteDevice(id string) error {
	// 0. Look up device first to get topic info for retained message cleanup
	var device database.Device
	if err := database.DB.Where("id = ?", id).First(&device).Error; err != nil {
		return fmt.Errorf("device not found: %s", id)
	}

	// 1. Add to blacklist (permanent storage to prevent MQTT re-creation)
	database.DB.Create(&database.BlacklistEntry{
		ID:        device.ID,
		Name:      device.Name,
		Room:      device.Room,
		Type:      device.Type,
		DeletedAt: time.Now(),
	})

	// 2. Delete from database
	err := database.DB.Transaction(func(tx *gorm.DB) error {
		if err := tx.Where("device_id = ?", id).Delete(&database.SensorLog{}).Error; err != nil {
			return err
		}
		if err := tx.Where("device_id = ?", id).Delete(&database.OperationLog{}).Error; err != nil {
			return err
		}
		if err := tx.Where("id = ?", id).Delete(&database.Device{}).Error; err != nil {
			return err
		}
		return nil
	})

	if err != nil {
		return fmt.Errorf("failed to delete device %s: %v", id, err)
	}

	fmt.Printf("DeleteDevice: successfully deleted %s (%s/%s) from database\n", id, device.Room, device.Type)

	// 3. Clear retained MQTT messages asynchronously
	if a.cfg != nil && a.mqttClient != nil && a.mqttClient.IsConnected() {
		topic := fmt.Sprintf("%s/%s/%s/%s/state", a.cfg.System, device.Room, device.Type, id)
		go func() {
			if clearErr := a.mqttClient.ClearRetained(topic); clearErr != nil {
				fmt.Printf("Warning: failed to clear retained message for device %s: %v\n", id, clearErr)
			} else {
				fmt.Printf("DeleteDevice: cleared retained message for %s\n", id)
			}
		}()
	}

	// 4. Notify frontend
	runtime.EventsEmit(a.ctx, "device_deleted", id)

	return nil
}

// GetMqttStatus returns the current connection status
func (a *App) GetMqttStatus() string {
	if a.mqttClient.IsConnected() {
		return "connected"
	}
	return "disconnected"
}

// GetBlacklist returns all deleted devices currently in the blacklist
func (a *App) GetBlacklist() []database.BlacklistEntry {
	var entries []database.BlacklistEntry
	database.DB.Find(&entries)
	return entries
}

// RemoveFromBlacklist removes a device ID from the blacklist, allowing re-discovery
func (a *App) RemoveFromBlacklist(id string) {
	database.DB.Where("id = ?", id).Delete(&database.BlacklistEntry{})
	fmt.Printf("Blacklist: removed %s\n", id)
}

// RemoveAllFromBlacklist removes all entries from the blacklist
func (a *App) RemoveAllFromBlacklist() {
	database.DB.Where("1 = 1").Delete(&database.BlacklistEntry{})
	fmt.Println("Blacklist: cleared all entries")
}

// ManualReconnect attempts to reconnect using existing config
func (a *App) ManualReconnect() (string, error) {
	if a.cfg == nil {
		return "", fmt.Errorf("no configuration available")
	}
	err := a.connectAndSubscribe(a.cfg)
	if err != nil {
		return "", fmt.Errorf("reconnect failed: %v", err)
	}
	return "Reconnection successful", nil
}

// FetchOperationLogs returns recent operation logs
func (a *App) FetchOperationLogs() []database.OperationLog {
	var logs []database.OperationLog
	database.DB.Order("created_at desc").Limit(50).Find(&logs)
	return logs
}

// FetchSensorHistory returns up to 120 recent sensor logs for a specific device, ordered chronologically
func (a *App) FetchSensorHistory(deviceID string) []database.SensorLog {
	var logs []database.SensorLog
	database.DB.Where("device_id = ?", deviceID).Order("created_at asc").Limit(120).Find(&logs)
	return logs
}

// ToggleDevice switches a light on or off
func (a *App) ToggleDevice(id string, state bool) {
	var device database.Device
	if err := database.DB.Where("id = ?", id).First(&device).Error; err == nil {
		device.IsOn = state
		database.DB.Save(&device)

		// Log the action (Source: APP)
		database.DB.Create(&database.OperationLog{
			DeviceID: id,
			Action:   "Toggle",
			Source:   "APP",
			Detail:   fmt.Sprintf("Switch turned %s via APP", map[bool]string{true: "ON", false: "OFF"}[state]),
		})

		// Publish to MQTT if connected
		if a.mqttClient.IsConnected() && a.cfg != nil {
			topic := fmt.Sprintf("%s/%s/%s/%s/cmd", a.cfg.System, device.Room, device.Type, device.ID)
			payload := map[string]interface{}{"isOn": state}
			a.mqttClient.Publish(topic, payload)
		}

		// Broadcast update to frontend
		runtime.EventsEmit(a.ctx, "device_update", map[string]interface{}{
			"type": "light",
			"data": LightDevice{ID: id, Name: device.Name, Room: device.Room, IsOn: state},
		})
	}
}

// GetConfig returns the current MQTT configuration
func (a *App) GetConfig() *config.MqttConfig {
	return a.cfg
}

// SelectCertificate opens a file dialog to select a TLS certificate
func (a *App) SelectCertificate() (string, error) {
	path, err := runtime.OpenFileDialog(a.ctx, runtime.OpenDialogOptions{
		Title: "选择客户端证书",
		Filters: []runtime.FileFilter{
			{DisplayName: "PEM Certificates (*.pem;*.crt)", Pattern: "*.pem;*.crt"},
			{DisplayName: "All Files", Pattern: "*.*"},
		},
	})
	if err != nil {
		return "", err
	}
	if path == "" {
		return "", nil
	}

	// Copy certificate to certs directory
	return config.CopyCertificate(path)
}

// SaveAndConnect saves the config and attempts to connect to MQTT
func (a *App) SaveAndConnect(cfg config.MqttConfig) (string, error) {
	err := config.SaveConfig(&cfg)
	if err != nil {
		return "", fmt.Errorf("failed to save config: %v", err)
	}

	a.cfg = &cfg

	err = a.connectAndSubscribe(&cfg)
	if err != nil {
		return "", fmt.Errorf("connection failed: %v", err)
	}

	return "Connected successfully", nil
}

// ConnectMQTT - Legacy method, keeping for compatibility during migration if needed
func (a *App) ConnectMQTT() string {
	if a.cfg != nil {
		err := a.connectAndSubscribe(a.cfg)
		if err != nil {
			return fmt.Sprintf("Reconnection failed: %v", err)
		}
		return "Reconnected successfully"
	}
	return "No config available"
}
