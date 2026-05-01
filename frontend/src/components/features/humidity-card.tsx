import * as React from "react"
import { Droplets } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { DeviceSettingsDialog } from "./device-settings-dialog"
import { SensorHistoryDialog } from "./sensor-history-dialog"
import { DeleteDeviceDialog } from "./delete-device-dialog"
import { useDeviceStore } from "@/stores/device-store"

interface HumidityCardProps {
  id: string
  name: string
  room?: string
  value: number // 0-100
  unit?: string
}

export const HumidityCard = React.memo(function HumidityCard({ id, name, room, value, unit = "%" }: HumidityCardProps) {
  const { getRoomDisplayName } = useDeviceStore()
  // Threshold logic for progress bar color
  const getProgressColor = (h: number) => {
    if (h < 30) return "bg-yellow-500" // Dry
    if (h > 70) return "bg-blue-600" // Humid
    return "bg-cyan-500" // Comfort
  }

  const progressColor = getProgressColor(value)

  return (
    <Card className="hover:shadow-md transition-shadow group relative">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-1">
            <CardTitle className="text-sm font-medium pr-1">{name}</CardTitle>
            <DeviceSettingsDialog id={id} currentName={name} />
            <DeleteDeviceDialog id={id} name={name} />
            <SensorHistoryDialog id={id} name={name} currentValue={value} unit={unit} colorClass={progressColor} />
          </div>
          {room && <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{getRoomDisplayName(room)}</p>}
        </div>
        <Droplets className="h-5 w-5 text-cyan-500" />
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-3 mt-4">
          <div className="flex items-baseline justify-between">
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-bold">{value}</span>
              <span className="text-sm text-muted-foreground font-medium">{unit}</span>
            </div>
            <span className="text-[10px] text-muted-foreground">
              {value < 30 ? "干燥" : value > 70 ? "潮湿" : "舒适"}
            </span>
          </div>
          <Progress value={value} className="h-2" indicatorClassName={progressColor} />
        </div>
      </CardContent>
    </Card>
  )
})
