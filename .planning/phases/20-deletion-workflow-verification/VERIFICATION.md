# Phase 20 -- UAT Checklist

## Pre-requisites
- [ ] Wails dev server running (`wails dev`)
- [ ] MQTT broker is online and reachable
- [ ] At least one device is actively publishing MQTT state messages
- [ ] Device cards are visible in the UI

## TC-01: Instant Store Removal on Delete
**Given** a device card is visible in the UI
**When** the user hovers over the card, clicks the delete icon, and confirms deletion in the AlertDialog
**Then** the card disappears from the UI immediately
**And** the device is no longer present in the `lights` or `sensors` arrays of the Zustand store
**And** no page reload or manual refresh is required
- [ ] Pass
- [ ] Fail

## TC-02: Re-discovery of Active Deleted Device
**Given** TC-01 has been executed and the device card has disappeared
**And** the device is still physically publishing MQTT messages to the broker
**When** the backend receives the next MQTT message from that device
**Then** the device is re-discovered as a new device (new DB ID)
**And** a new device card appears in the UI via the `device_discovered` event
**And** the device remains functional (lights toggle, sensor data updates)
- [ ] Pass
- [ ] Fail

## TC-03: Offline Deleted Device Does Not Reappear
**Given** a device that is no longer publishing MQTT messages is deleted via the UI
**When** the MQTT handler receives no further messages from that device ID
**Then** the device card stays gone
**And** no orphan card or loading state remains
- [ ] Pass
- [ ] Fail

## Edge Cases
- [ ] Delete multiple devices consecutively -- each card disappears in sequence
- [ ] Delete a light, verify only light cards are affected (sensor cards unchanged)
- [ ] Delete a sensor, verify only sensor cards are affected (light cards unchanged)
- [ ] Rapid delete + device_discovered race condition: delete a device and immediately receive a new MQTT message -- verify the device reappears (upsert handles this)

## Final Sign-off
- [ ] REQ-MGMT-04 verified: Instant store removal works without page reload
- [ ] REQ-MGMT-05 verified: Active device is re-discovered after deletion
- [ ] Phase 20 complete and milestone v1.4-device-cleanup ready for sign-off
---
