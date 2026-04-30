export interface LightDevice {
  id: string
  name: string
  room: string
  isOn: boolean
}

export interface SensorDevice {
  id: string
  name: string
  room: string
  value: number
  unit: string
  trend: string // Relaxed to string for Wails compatibility
}

export interface AppState {
  lights: LightDevice[]
  sensors: SensorDevice[]
}

export interface DeviceStore {
  lights: LightDevice[]
  sensors: SensorDevice[]
  setInitialState: (state: AppState) => void
  updateLight: (light: LightDevice) => void
  updateSensor: (sensor: SensorDevice) => void
}
