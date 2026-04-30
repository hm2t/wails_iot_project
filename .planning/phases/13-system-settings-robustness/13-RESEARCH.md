# Research: Phase 13 — System Settings & Robustness

## Technical Focus
1. **MQTT Lifecycle Hooks**: Investigating Paho MQTT callbacks (`OnConnect`, `OnConnectionLost`) to accurately trigger UI status updates via Wails events.
2. **SQLite Conflict Resolution**: Ensuring that manual alias updates in the DB take precedence over MQTT discovery logic.
3. **Zustand Connection State**: Managing the 'Connecting' state during manual retries to prevent UI race conditions.
4. **Log Enrichment**: Designing the schema migration for `OperationLog` to include the `source` field.

## Findings (Pre-analysis)
- **Status Events**: We should emit `mqtt_status_changed` with values `connected`, `disconnected`, or `error`.
- **Alias Logic**: In `handleMqttMessage`, the logic should check if a device name already exists in the DB. If it does, and it differs from the ID, we assume it's a user-set alias and don't overwrite it.
- **Reconnection**: The `mqttClient.Connect(cfg)` method can be reused. We need to ensure we don't create duplicate subscribers when reconnecting.
- **UI Components**: Use `lucide-react`'s `Pencil` for edit buttons and `AlertCircle`/`CheckCircle`/`Loader2` for status lights.

## Schema Updates
- `OperationLog`: Add `Source string` (default: "DEVICE").
- `Device`: `Name` will be used for the alias.
