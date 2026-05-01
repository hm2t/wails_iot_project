package mqtt

import (
	"crypto/tls"
	"crypto/x509"
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"time"

	"simple_wails/internal/config"

	mqtt "github.com/eclipse/paho.mqtt.golang"
)

type TopicInfo struct {
	System   string
	Location string
	Type     string
	ID       string
	Category string
}

type Client struct {
	mqttClient mqtt.Client
}

func NewClient() *Client {
	return &Client{}
}

func (c *Client) Connect(cfg *config.MqttConfig, onConnect func(), onLost func(error)) error {
	opts := mqtt.NewClientOptions()
	broker := fmt.Sprintf("tcp://%s:%d", cfg.Address, cfg.Port)
	if cfg.CertPath != "" {
		broker = fmt.Sprintf("ssl://%s:%d", cfg.Address, cfg.Port)
		tlsConfig, err := c.createTLSConfig(cfg.CertPath)
		if err != nil {
			return fmt.Errorf("failed to create TLS config: %v", err)
		}
		opts.SetTLSConfig(tlsConfig)
	}

	opts.AddBroker(broker)
	opts.SetClientID(cfg.ClientID)
	opts.SetUsername(cfg.Username)
	opts.SetPassword(cfg.Password)
	
	// Ensure stable connection with explicit keep-alive
	opts.SetKeepAlive(60 * time.Second)
	opts.SetPingTimeout(10 * time.Second)

	opts.SetCleanSession(true)
	opts.SetAutoReconnect(true)
	opts.SetConnectTimeout(10 * time.Second)

	opts.OnConnect = func(client mqtt.Client) {
		if onConnect != nil {
			onConnect()
		}
	}
	opts.OnConnectionLost = func(client mqtt.Client, err error) {
		fmt.Printf("[%s] MQTT Connection Lost: %v\n", time.Now().Format("15:04:05"), err)
		if onLost != nil {
			onLost(err)
		}
	}

	c.mqttClient = mqtt.NewClient(opts)
	if token := c.mqttClient.Connect(); token.Wait() && token.Error() != nil {
		return token.Error()
	}

	return nil
}

func (c *Client) Disconnect() {
	if c.mqttClient != nil && c.mqttClient.IsConnected() {
		c.mqttClient.Disconnect(250)
	}
}

func (c *Client) IsConnected() bool {
	return c.mqttClient != nil && c.mqttClient.IsConnected()
}

func (c *Client) Subscribe(topic string, callback mqtt.MessageHandler) error {
	token := c.mqttClient.Subscribe(topic, 1, callback)
	if !token.WaitTimeout(5 * time.Second) {
		return fmt.Errorf("timeout subscribing to topic %s", topic)
	}
	return token.Error()
}

func (c *Client) Publish(topic string, payload interface{}) error {
	token := c.mqttClient.Publish(topic, 1, false, payload)
	if !token.WaitTimeout(3 * time.Second) {
		return fmt.Errorf("timeout publishing to topic %s", topic)
	}
	return token.Error()
}

// ClearRetained clears a retained MQTT message by publishing an empty payload with retain=true
func (c *Client) ClearRetained(topic string) error {
	token := c.mqttClient.Publish(topic, 1, true, []byte{})
	if !token.WaitTimeout(3 * time.Second) {
		return fmt.Errorf("timeout clearing retained message on topic %s", topic)
	}
	return token.Error()
}

func ParseTopic(topic string) (*TopicInfo, error) {
	parts := strings.Split(topic, "/")
	if len(parts) != 5 {
		return nil, fmt.Errorf("invalid topic format: %s", topic)
	}
	return &TopicInfo{
		System:   parts[0],
		Location: parts[1],
		Type:     parts[2],
		ID:       parts[3],
		Category: parts[4],
	}, nil
}

func (c *Client) createTLSConfig(certPath string) (*tls.Config, error) {
	if !filepath.IsAbs(certPath) {
		certPath = filepath.Join(config.ExeDir, certPath)
	}
	certFile, err := os.ReadFile(certPath)
	if err != nil {
		return nil, err
	}

	certPool := x509.NewCertPool()
	if !certPool.AppendCertsFromPEM(certFile) {
		return nil, fmt.Errorf("failed to append cert from %s", certPath)
	}

	return &tls.Config{
		RootCAs: certPool,
	}, nil
}
