import { useEffect, useState, useMemo } from 'react'
import { DashboardLayout } from '@/components/layout/dashboard-layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { BulbCard } from '@/components/features/bulb-card'
import { TempCard } from '@/components/features/temp-card'
import { HumidityCard } from '@/components/features/humidity-card'
import { ShieldCheck, SearchX } from 'lucide-react'
import { useDeviceStore } from '@/stores/device-store'
import { GetInitialState, GetMqttStatus } from '@/../wailsjs/go/main/App'
import * as runtime from '@/../wailsjs/runtime/runtime'

function App() {
  const { 
    lights, 
    sensors, 
    setInitialState, 
    updateLight, 
    updateSensor, 
    upsertLight, 
    upsertSensor,
    searchQuery,
    activeCategory,
    activeRoom,
    setMqttStatus,
    removeDevice
  } = useDeviceStore()
  
  const [mqttModalOpen, setMqttModalOpen] = useState(false)

  useEffect(() => {
    // 1. Fetch initial state
    GetInitialState().then((state) => {
      setInitialState(state)
    })

    // 2. Setup event listener for live updates (handles both new and existing)
    const unbindUpdate = runtime.EventsOn('device_update', (data: any) => {
      if (data.type === 'light') {
        upsertLight(data.data)
      } else if (data.type === 'sensor') {
        upsertSensor(data.data)
      }
    })

    // 3. Setup event listener for discovered devices (can share same logic)
    const unbindDiscovered = runtime.EventsOn('device_discovered', (data: any) => {
      if (data.type === 'light') {
        upsertLight(data.data)
      } else if (data.type === 'sensor') {
        upsertSensor(data.data)
      }
    })

    // 4. Setup event listener for MQTT status + sync current state
    const unbindStatus = runtime.EventsOn('mqtt_status_changed', (status: any) => {
      setMqttStatus(status)
    })
    GetMqttStatus().then((status) => {
      setMqttStatus(status as 'connected' | 'disconnected' | 'connecting')
    })

    // 5. Setup event listener for missing config
    const unbindConfig = runtime.EventsOn('config_missing', () => {
      setMqttModalOpen(true)
    })

    // 6. Setup event listener for device deletion
    const unbindDeleted = runtime.EventsOn('device_deleted', (id: any) => {
      removeDevice(id as string)
    })

    return () => {
      unbindUpdate()
      unbindDiscovered()
      unbindStatus()
      unbindConfig()
      unbindDeleted()
    }
  }, [setInitialState, updateLight, updateSensor, upsertLight, upsertSensor, setMqttStatus, removeDevice])

  // --- Filtering Logic ---
  const filteredDevices = useMemo(() => {
    // 1. Filter by Category
    let resultLights = activeCategory === 'all' || activeCategory === 'light' ? lights : [];
    let resultSensors = activeCategory === 'all' || activeCategory === 'sensor' ? sensors : [];

    // 2. Filter by Room
    if (activeRoom) {
      resultLights = resultLights.filter(l => l.room === activeRoom);
      resultSensors = resultSensors.filter(s => s.room === activeRoom);
    }

    // 3. Filter by Search Query
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matches = (d: any) => 
        d.name.toLowerCase().includes(q) || 
        d.id.toLowerCase().includes(q) || 
        d.room.toLowerCase().includes(q);
      
      resultLights = resultLights.filter(matches);
      resultSensors = resultSensors.filter(matches);
    }

    return { lights: resultLights, sensors: resultSensors };
  }, [lights, sensors, activeCategory, activeRoom, searchQuery]);

  const isEmpty = filteredDevices.lights.length === 0 && filteredDevices.sensors.length === 0;

  return (
    <DashboardLayout mqttModalOpen={mqttModalOpen} onMqttModalChange={setMqttModalOpen}>
      <div className="space-y-6 h-full flex flex-col">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            {activeRoom ? `${activeRoom} - ` : ''}
            {activeCategory === 'light' ? '灯光控制' : activeCategory === 'sensor' ? '传感器监控' : '常用设备'}
          </h2>
          <p className="text-muted-foreground text-sm">
            {searchQuery ? `搜索 "${searchQuery}" 的结果` : '快速控制和监控您的核心 IoT 设备。'}
          </p>
        </div>

        {isEmpty ? (
          <div className="flex-1 flex flex-col items-center justify-center py-20 opacity-60">
            <SearchX className="h-12 w-12 mb-4 text-muted-foreground" />
            <h3 className="text-lg font-medium">未找到匹配的设备</h3>
            <p className="text-sm">请尝试更改过滤条件或搜索关键词。</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {/* 灯光控制 */}
            {filteredDevices.lights.map((light) => (
              <BulbCard 
                key={light.id}
                id={light.id}
                name={light.name}
                room={light.room}
                isOn={light.isOn}
              />
            ))}
            
            {/* 传感器监控 */}
            {filteredDevices.sensors.map((sensor) => (
              sensor.deviceType === 'temp' ? (
                <TempCard
                  key={sensor.id}
                  id={sensor.id}
                  name={sensor.name}
                  room={sensor.room}
                  value={sensor.value}
                  unit={sensor.unit}
                  trend={sensor.trend}
                />
              ) : (
                <HumidityCard
                  key={sensor.id}
                  id={sensor.id}
                  name={sensor.name}
                  room={sensor.room}
                  value={sensor.value}
                  unit={sensor.unit}
                />
              )
            ))}

            {/* 安防占位 (Only show in 'all' or 'security' category and if no activeRoom/search or matching) */}
            {(activeCategory === 'all' || activeCategory === 'security') && !activeRoom && !searchQuery && (
              <Card className="hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">安防系统</CardTitle>
                  <ShieldCheck className="h-4 w-4 text-green-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">已布防</div>
                  <p className="text-xs text-muted-foreground mt-1">所有门窗已关闭</p>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

export default App
