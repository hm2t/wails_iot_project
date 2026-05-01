package config

import (
	"fmt"
	"os"
	"path/filepath"

	"github.com/spf13/viper"
)

type MqttConfig struct {
	Address      string `mapstructure:"address" json:"address"`
	Port         int    `mapstructure:"port" json:"port"`
	ClientID     string `mapstructure:"client_id" json:"clientId"`
	Username     string `mapstructure:"username" json:"username"`
	Password     string `mapstructure:"password" json:"password"`
	CertPath     string `mapstructure:"cert_path" json:"certPath"`
	AutoConnect  bool   `mapstructure:"auto_connect" json:"autoConnect"`
	System       string `mapstructure:"system" json:"system"`
}

var (
	configFileName = "config.yaml"
	ExeDir         = "" // Set from main.go via InitPaths
)

func InitPaths() {
	exe, err := os.Executable()
	if err == nil {
		ExeDir = filepath.Dir(exe)
	}
	if ExeDir == "" {
		ExeDir = "."
	}
	configFileName = filepath.Join(ExeDir, "config.yaml")
}

func LoadConfig() (*MqttConfig, error) {
	viper.SetConfigFile(configFileName)
	viper.SetConfigType("yaml")
	viper.SetDefault("system", "smart_home")

	if err := viper.ReadInConfig(); err != nil {
		if _, ok := err.(viper.ConfigFileNotFoundError); ok {
			return nil, fmt.Errorf("config file not found")
		}
		if _, err := os.Stat(configFileName); os.IsNotExist(err) {
			return nil, fmt.Errorf("config file not found")
		}
		return nil, err
	}

	var config MqttConfig
	if err := viper.Unmarshal(&config); err != nil {
		return nil, err
	}

	return &config, nil
}

func SaveConfig(config *MqttConfig) error {
	viper.Set("address", config.Address)
	viper.Set("port", config.Port)
	viper.Set("client_id", config.ClientID)
	viper.Set("username", config.Username)
	viper.Set("password", config.Password)
	viper.Set("cert_path", config.CertPath)
	viper.Set("auto_connect", config.AutoConnect)
	viper.Set("system", config.System)

	viper.SetConfigFile(configFileName)
	return viper.WriteConfigAs(configFileName)
}

func IsConfigValid(config *MqttConfig) bool {
	return config != nil && config.Address != "" && config.Port != 0
}

func CopyCertificate(srcPath string) (string, error) {
	if srcPath == "" {
		return "", nil
	}

	certDir := filepath.Join(ExeDir, "certs")
	if err := os.MkdirAll(certDir, 0755); err != nil {
		return "", err
	}

	fileName := filepath.Base(srcPath)
	destPath := filepath.Join(certDir, fileName)

	input, err := os.ReadFile(srcPath)
	if err != nil {
		return "", err
	}

	err = os.WriteFile(destPath, input, 0644)
	if err != nil {
		return "", err
	}

	return destPath, nil
}
