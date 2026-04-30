# Research: Phase 10 — Topic Normalization

## Technical Focus
1. **Topic Parsing (strings.Split)**: Go's `strings.Split` behavior with leading/trailing slashes. Handling malformed topics (e.g., missing levels).
2. **Wildcard Subscription (Paho MQTT)**: Best way to handle message callbacks for wildcards. `mqttClient.Subscribe(topic, qos, callback)`.
3. **Dynamic Object Creation in Go**: How to represent a "Newly Discovered Device" before it's properly identified. Mapping `device_type` strings to frontend component names.
4. **Zustand `upsert` Logic**: Implementing a robust way to update existing devices or append new ones in the frontend store without duplication.

## Findings (Pre-analysis)
- **Topic Parser**: A dedicated helper function `ParseTopic(topic string)` returning a struct `{System, Location, Type, ID, Category}` is necessary.
- **Message Routing**: We need a central callback that dispatches based on the `Category` level.
- **Payload Handling**: Most MQTT payloads will be JSON strings. We need to decide if the backend unmarshals them or just passes them to the frontend. *Recommendation: Backend unmarshals into a map to validate basic fields, then emits to frontend.*
- **Discovery**: When a new device is discovered, Go should emit a `device_discovered` event, and the frontend store should add it to the appropriate array (lights or sensors).

## Topic Levels (Indices)
0: System (e.g., "smart_home")
1: Location (e.g., "living_room")
2: Type (e.g., "light", "temp_sensor")
3: ID (e.g., "sn12345")
4: Category (e.g., "state", "cmd")
