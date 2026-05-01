import * as React from "react"
import { Thermometer, TrendingUp, TrendingDown, Minus } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { DeviceSettingsDialog } from "./device-settings-dialog"
import { SensorHistoryDialog } from "./sensor-history-dialog"
import { DeleteDeviceDialog } from "./delete-device-dialog"
import { useDeviceStore } from "@/stores/device-store"

interface TempCardProps {
  id: string
  name: string
  room?: string
  value: number
  unit?: string
  trend?: string
}

export const TempCard = React.memo(function TempCard({ id, name, room, value, unit = "℃", trend = "stable" }: TempCardProps) {
  const { getRoomDisplayName } = useDeviceStore()
  // Threshold logic
  const getStatusColor = (temp: number) => {
    if (temp >= 30) return "text-red-500" // Hot
    if (temp <= 15) return "text-blue-400" // Cold
    return "text-blue-500" // Normal/Comfort
  }

  const TrendIcon = ({
    up: TrendingUp,
    down: TrendingDown,
    stable: Minus,
  }[trend as 'up' | 'down' | 'stable'] || Minus)

  const statusColor = getStatusColor(value)

  return (
    <Card className="hover:shadow-md transition-shadow group relative">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-1">
            <CardTitle className="text-sm font-medium pr-1">{name}</CardTitle>
            <DeviceSettingsDialog id={id} currentName={name} />
            <DeleteDeviceDialog id={id} name={name} />
            <SensorHistoryDialog id={id} name={name} currentValue={value} unit={unit} colorClass={statusColor} />
          </div>
          {room && <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{getRoomDisplayName(room)}</p>}
        </div>
        <Thermometer className={cn("h-5 w-5", statusColor)} />
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between mt-4">
          <div className="flex flex-col">
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-bold">{value}</span>
              <span className="text-sm text-muted-foreground font-medium">{unit}</span>
            </div>
            <div className="flex items-center gap-1 mt-1">
              <TrendIcon className="h-3 w-3 text-muted-foreground" />
              <span className="text-[10px] text-muted-foreground">
                {trend === "up" ? "正在上升" : trend === "down" ? "正在下降" : "保持稳定"}
              </span>
            </div>
          </div>
          {value >= 30 && (
            <div className="bg-red-500/10 text-red-500 text-[10px] px-2 py-1 rounded-full font-medium">
              高温告警
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
})
