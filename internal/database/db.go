package database

import (
	"context"
	"log"
	"path/filepath"
	"time"

	"simple_wails/internal/config"

	"gorm.io/driver/sqlite"
	"gorm.io/gorm"
)

type Device struct {
	ID        string    `gorm:"primaryKey" json:"id"`
	Name      string    `json:"name"`
	Room      string    `json:"room"`
	Type      string    `json:"type"` // "light", "temp", "hum", etc.
	LastValue float64   `json:"value"`
	IsOn      bool      `json:"isOn"`
	Unit      string    `json:"unit"`
	Trend     string    `json:"trend"`
	UpdatedAt time.Time `json:"updatedAt"`
}

type SensorLog struct {
	ID        uint      `gorm:"primaryKey"`
	DeviceID  string    `gorm:"index"`
	Value     float64
	CreatedAt time.Time `gorm:"index"`
}

type OperationLog struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	DeviceID  string    `json:"deviceId"`
	Action    string    `json:"action"` // e.g., "Toggle", "Connect"
	Source    string    `json:"source"` // e.g., "APP", "DEVICE"
	Detail    string    `json:"detail"`
	CreatedAt time.Time `json:"createdAt"`
}

type Room struct {
	Location  string    `gorm:"primaryKey" json:"location"`
	Alias     string    `json:"alias"`
	CreatedAt time.Time `json:"createdAt"`
	UpdatedAt time.Time `json:"updatedAt"`
}

type BlacklistEntry struct {
	ID        string    `gorm:"primaryKey" json:"id"`
	Name      string    `json:"name"`
	Room      string    `json:"room"`
	Type      string    `json:"type"`
	DeletedAt time.Time `json:"deletedAt"`
}

var DB *gorm.DB

func InitDB() error {
	var err error
	dbPath := filepath.Join(config.ExeDir, "iot.db")
	DB, err = gorm.Open(sqlite.Open(dbPath), &gorm.Config{})
	if err != nil {
		return err
	}

	// Enable WAL mode for better concurrency
	if err := DB.Exec("PRAGMA journal_mode=WAL;").Error; err != nil {
		log.Printf("Failed to enable WAL mode: %v", err)
	}

	// Auto Migrate
	err = DB.AutoMigrate(&Device{}, &SensorLog{}, &OperationLog{}, &Room{}, &BlacklistEntry{})
	if err != nil {
		return err
	}

	log.Println("Database initialized, WAL enabled, and migrated.")
	return nil
}

// StartPruningWorker runs periodically to prune old logs asynchronously
func StartPruningWorker(ctx context.Context) {
	ticker := time.NewTicker(5 * time.Minute)
	go func() {
		for {
			select {
			case <-ctx.Done():
				ticker.Stop()
				return
			case <-ticker.C:
				pruneDatabase()
			}
		}
	}()
}

func pruneDatabase() {
	if DB == nil {
		return
	}

	// Keep 1000 operation logs globally
	if err := DB.Exec(`DELETE FROM operation_logs WHERE id NOT IN (SELECT id FROM operation_logs ORDER BY created_at DESC LIMIT 1000)`).Error; err != nil {
		log.Printf("Failed to prune operation logs: %v", err)
	}

	// Keep 120 sensor logs per device using SQLite Window functions
	if err := DB.Exec(`
		DELETE FROM sensor_logs WHERE id IN (
			SELECT id FROM (
				SELECT id, ROW_NUMBER() OVER (PARTITION BY device_id ORDER BY created_at DESC) as rn
				FROM sensor_logs
			) WHERE rn > 120
		)
	`).Error; err != nil {
		log.Printf("Failed to prune sensor logs: %v", err)
	}
}
