import { create } from 'zustand'
import type { DeviceStore, AppState, LightDevice, SensorDevice, Room } from '@/types/device'

export const useDeviceStore = create<DeviceStore>((set, get) => ({
  lights: [],
  sensors: [],
  rooms: [],
  
  // Filtering initial states
  searchQuery: '',
  activeCategory: 'all',
  activeRoom: null,

  // Connectivity status
  mqttStatus: 'disconnected',

  setInitialState: (state: AppState) => set({ 
    lights: state.lights || [], 
    sensors: state.sensors || [],
    rooms: state.rooms || []
  }),
  
  updateLight: (light: LightDevice) => set((state) => ({
    lights: state.lights.map((l) => (l.id === light.id ? light : l)),
  })),
  
  updateSensor: (sensor: SensorDevice) => set((state) => ({
    sensors: state.sensors.map((s) => (s.id === sensor.id ? sensor : s)),
  })),
  
  upsertLight: (light: LightDevice) => set((state) => {
    const exists = state.lights.some(l => l.id === light.id);
    if (exists) {
      return { lights: state.lights.map(l => l.id === light.id ? light : l) };
    }
    return { lights: [...state.lights, light] };
  }),
  
  upsertSensor: (sensor: SensorDevice) => set((state) => {
    const exists = state.sensors.some(s => s.id === sensor.id);
    if (exists) {
      return { sensors: state.sensors.map(s => s.id === sensor.id ? sensor : s) };
    }
    return { sensors: [...state.sensors, sensor] };
  }),

  removeDevice: (id: string) => set((state) => ({
    lights: state.lights.filter(l => l.id !== id),
    sensors: state.sensors.filter(s => s.id !== id),
  })),

  // Filter actions implementation
  setSearchQuery: (query: string) => set({ searchQuery: query }),
  setActiveCategory: (category: string) => set({ activeCategory: category }),
  setActiveRoom: (room: string | null) => set({ activeRoom: room }),

  // Robustness actions
  setMqttStatus: (status: any) => set({ mqttStatus: status }),
  
  updateDeviceNameLocal: (id: string, newName: string) => set((state) => ({
    lights: state.lights.map(l => l.id === id ? { ...l, name: newName } : l),
    sensors: state.sensors.map(s => s.id === id ? { ...s, name: newName } : s),
  })),

  updateDeviceUnitLocal: (id: string, newUnit: string) => set((state) => ({
    sensors: state.sensors.map(s => s.id === id ? { ...s, unit: newUnit } : s),
  })),

  // Room Alias actions
  updateRoomAliasLocal: (location: string, newAlias: string) => set((state) => {
    const exists = state.rooms.some(r => r.location === location);
    if (exists) {
      return { rooms: state.rooms.map(r => r.location === location ? { ...r, alias: newAlias } : r) };
    }
    return { rooms: [...state.rooms, { location, alias: newAlias }] };
  }),

  getRoomDisplayName: (location: string) => {
    const room = get().rooms.find(r => r.location === location)
    return room && room.alias ? room.alias : location
  }
}))
