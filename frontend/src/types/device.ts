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
  trend: string
  deviceType: string
}

export interface Room {
  location: string
  alias: string
}

export interface BlacklistEntry {
  id: string
  name: string
  room: string
  type: string
  deletedAt: string
}

export interface AppState {
  lights: LightDevice[]
  sensors: SensorDevice[]
  rooms: Room[]
}

export interface DeviceStore {
  lights: LightDevice[]
  sensors: SensorDevice[]
  rooms: Room[]
  
  // Filtering states
  searchQuery: string
  activeCategory: string // 'all' | 'light' | 'sensor' | 'security'
  activeRoom: string | null

  // Connectivity status
  mqttStatus: 'connected' | 'disconnected' | 'connecting'

  // Actions
  setInitialState: (state: AppState) => void
  updateLight: (light: LightDevice) => void
  updateSensor: (sensor: SensorDevice) => void
  upsertLight: (light: LightDevice) => void
  upsertSensor: (sensor: SensorDevice) => void
  removeDevice: (id: string) => void

  // Filter actions
  setSearchQuery: (query: string) => void
  setActiveCategory: (category: string) => void
  setActiveRoom: (room: string | null) => void

  // Robustness & Settings actions
  setMqttStatus: (status: 'connected' | 'disconnected' | 'connecting') => void
  updateDeviceNameLocal: (id: string, newName: string) => void
  updateDeviceUnitLocal: (id: string, newUnit: string) => void
  updateRoomAliasLocal: (location: string, newAlias: string) => void
  getRoomDisplayName: (location: string) => string
}
