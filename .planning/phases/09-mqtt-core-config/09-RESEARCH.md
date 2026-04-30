# Research: Phase 9 — MQTT Core & Config Management

## Technical Focus
1. **Viper for Go**: How to initialize, read, and write YAML files using `spf13/viper`. Best practices for default values and file existence checks.
2. **paho.mqtt.golang**: Integrating the standard Go MQTT library. Handling connection lifecycle, callbacks (OnConnect, OnConnectionLost), and TLS certificate loading.
3. **Wails Native API**: Using `runtime.OpenFileDialog` for certificate selection and `runtime.EventsEmit` for frontend notifications (e.g., config missing).
4. **Certificate Handling**: Safe ways to copy files in Go (`io.Copy`) and relative path management for the `./certs` directory.

## Findings (Pre-analysis)
- **Viper**: `viper.SafeWriteConfig()` is useful for initial setup. We should use `viper.SetConfigFile("config.yaml")` for explicit control in the root directory.
- **MQTT**: We need a singleton or managed instance of the MQTT client to avoid multiple connections. Using a `channel` or `WaitToken` is necessary for synchronous connection feedback during the "Test Connection" phase.
- **TLS**: `tls.Config` with `tls.LoadX509KeyPair` or `tls.AppendCertsFromPEM` will be needed if certificates are provided.
- **Wails Bridge**: We should define a `MqttConfig` struct in Go that matches the frontend form fields for easy binding.

## Dependencies to Add
- `github.com/spf13/viper`
- `github.com/eclipse/paho.mqtt.golang`
