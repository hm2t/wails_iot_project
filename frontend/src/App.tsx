import { useEffect } from 'react'
import { DashboardLayout } from '@/components/layout/dashboard-layout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { BulbCard } from '@/components/features/bulb-card'
import { TempCard } from '@/components/features/temp-card'
import { HumidityCard } from '@/components/features/humidity-card'
import { ShieldCheck } from 'lucide-react'
import { useDeviceStore } from '@/stores/device-store'
import { GetInitialState } from '@/../wailsjs/go/main/App'
import * as runtime from '@/../wailsjs/runtime/runtime'

function App() {
  const { lights, sensors, setInitialState, updateLight, updateSensor } = useDeviceStore()

  useEffect(() => {
    // 1. Fetch initial state
    GetInitialState().then((state) => {
      setInitialState(state)
    })

    // 2. Setup event listener for live updates
    const unbind = runtime.EventsOn('device_update', (data: any) => {
      if (data.type === 'light') {
        updateLight(data.data)
      } else if (data.type === 'sensor') {
        updateSensor(data.data)
      }
    })

    return () => unbind()
  }, [setInitialState, updateLight, updateSensor])

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">常用设备</h2>
          <p className="text-muted-foreground text-sm">快速控制和监控您的核心 IoT 设备。</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {/* 灯光控制 */}
          {lights.map((light) => (
            <BulbCard 
              key={light.id}
              id={light.id}
              name={light.name}
              room={light.room}
              isOn={light.isOn}
            />
          ))}
          
          {/* 传感器监控 */}
          {sensors.map((sensor) => (
            sensor.unit === '℃' ? (
              <TempCard 
                key={sensor.id}
                id={sensor.id}
                name={sensor.name}
                room={sensor.room}
                value={sensor.value}
                trend={sensor.trend}
              />
            ) : (
              <HumidityCard 
                key={sensor.id}
                id={sensor.id}
                name={sensor.name}
                room={sensor.room}
                value={sensor.value}
              />
            )
          ))}

          {/* 安防占位 */}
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
        </div>
      </div>
    </DashboardLayout>
  )
}

export default App
