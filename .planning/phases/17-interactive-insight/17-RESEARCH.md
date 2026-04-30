# Research: Phase 17 — Dashboard Interactive Insight

## Technical Focus
1. **On-Demand Data Fetching**: Implementing a robust loading pattern in React. When the Dialog opens, we need to show a loading state, call `FetchSensorHistory(id)`, update the local state with the returned data, and then render the `SensorChart`.
2. **Component Composition**: How to elegantly wrap the `SensorChart` inside a shadcn `Dialog`. The Dialog needs to know the device's `name`, `id`, `colorHex`, and `unit`.
3. **Trigger Placement**: Finding the right spot in the `CardHeader` of `TempCard` and `HumidityCard` to place the trigger button (e.g., a `LineChart` icon) without disrupting the layout or the existing `DeviceSettingsDialog` trigger.

## Findings (Pre-analysis)
- **Data Fetching Pattern**:
  ```tsx
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  useEffect(() => {
    if (open) {
      setLoading(true)
      FetchSensorHistory(id).then(setData).finally(() => setLoading(false))
    }
  }, [open, id])
  ```
- **Trigger Alignment**: We already have a flex container in the `CardHeader` for the title and the edit button. We can simply add another `Button variant="ghost" size="icon"` containing the chart icon next to the edit button.
- **Color Inheritance**: The `getStatusColor` (Temp) and `getProgressColor` (Humidity) functions currently return Tailwind classes (e.g., `text-red-500`). `SensorChart` expects a hex code. We need a simple mapping function inside the dialog or the card to convert these common classes to hex codes (e.g., `text-red-500` -> `#ef4444`).
