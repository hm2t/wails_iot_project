package main

import (
	"context"
	"math/rand"
	"sync"
	"time"

	"github.com/wailsapp/wails/v2/pkg/runtime"
)

// Device definitions
type LightDevice struct {
	ID   string `json:"id"`
	Name string `json:"name"`
	Room string `json:"room"`
	IsOn bool   `json:"isOn"`
}

type SensorDevice struct {
	ID    string  `json:"id"`
	Name  string  `json:"name"`
	Room  string  `json:"room"`
	Value float64 `json:"value"`
	Unit  string  `json:"unit"`
	Trend string  `json:"trend"` // "up", "down", "stable"
}

type AppState struct {
	Lights  []*LightDevice  `json:"lights"`
	Sensors []*SensorDevice `json:"sensors"`
}

// App struct
type App struct {
	ctx   context.Context
	state AppState
	mu    sync.Mutex
}

// NewApp creates a new App application struct
func NewApp() *App {
	return &App{
		state: AppState{
			Lights: []*LightDevice{
				{ID: "light-1", Name: "客厅大灯", Room: "客厅", IsOn: true},
				{ID: "light-2", Name: "卧室台灯", Room: "主卧", IsOn: false},
			},
			Sensors: []*SensorDevice{
				{ID: "temp-1", Name: "室内温度", Room: "客厅", Value: 24.5, Unit: "℃", Trend: "stable"},
				{ID: "temp-2", Name: "室外温度", Room: "阳台", Value: 31.2, Unit: "℃", Trend: "up"},
				{ID: "hum-1", Name: "室内湿度", Room: "客厅", Value: 45.0, Unit: "%", Trend: "stable"},
				{ID: "hum-2", Name: "加湿器水位", Room: "卧室", Value: 18.0, Unit: "%", Trend: "down"},
			},
		},
	}
}

// startup is called when the app starts.
func (a *App) startup(ctx context.Context) {
	a.ctx = ctx
	go a.simulateData()
}

// simulateData runs in the background to simulate real-time IoT events
func (a *App) simulateData() {
	ticker := time.NewTicker(3 * time.Second)
	defer ticker.Stop()

	for {
		select {
		case <-a.ctx.Done():
			return
		case <-ticker.C:
			a.mu.Lock()
			// Simulate sensor drift
			for _, s := range a.state.Sensors {
				change := (rand.Float64() - 0.45) * 0.5 // Slight bias upwards
				s.Value = float64(int((s.Value+change)*10)) / 10
				
				if change > 0.05 {
					s.Trend = "up"
				} else if change < -0.05 {
					s.Trend = "down"
				} else {
					s.Trend = "stable"
				}
				
				// Emit update event for this specific sensor
				runtime.EventsEmit(a.ctx, "device_update", map[string]interface{}{
					"type": "sensor",
					"data": s,
				})
			}
			a.mu.Unlock()
		}
	}
}

// GetInitialState returns the current state of all devices
func (a *App) GetInitialState() AppState {
	a.mu.Lock()
	defer a.mu.Unlock()
	return a.state
}

// ToggleDevice switches a light on or off
func (a *App) ToggleDevice(id string, state bool) {
	a.mu.Lock()
	defer a.mu.Unlock()

	for _, l := range a.state.Lights {
		if l.ID == id {
			l.IsOn = state
			// Broadcast the update
			runtime.EventsEmit(a.ctx, "device_update", map[string]interface{}{
				"type": "light",
				"data": l,
			})
			return
		}
	}
}

// ConnectMQTT simulates an MQTT connection sequence
func (a *App) ConnectMQTT() string {
	time.Sleep(1500 * time.Millisecond) // Simulate network lag
	return "Connected to EMQX Broker at broker.emqx.io:1883"
}
