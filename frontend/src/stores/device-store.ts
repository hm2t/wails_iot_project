import { create } from 'zustand'
import type { DeviceStore, AppState, LightDevice, SensorDevice } from '@/types/device'

export const useDeviceStore = create<DeviceStore>((set) => ({
  lights: [],
  sensors: [],
  setInitialState: (state: AppState) => set({ 
    lights: state.lights || [], 
    sensors: state.sensors || [] 
  }),
  updateLight: (light: LightDevice) => set((state) => ({
    lights: state.lights.map((l) => (l.id === light.id ? light : l)),
  })),
  updateSensor: (sensor: SensorDevice) => set((state) => ({
    sensors: state.sensors.map((s) => (s.id === sensor.id ? sensor : s)),
  })),
}))
