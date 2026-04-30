import * as React from 'react'
import { LineChart, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { SensorChart, ChartDataPoint } from './sensor-chart'
import { FetchSensorHistory } from '@/../wailsjs/go/main/App'

interface SensorHistoryProps {
  id: string
  name: string
  currentValue: number
  unit: string
  colorClass: string
}

// Simple utility to map common Tailwind text/bg classes to hex for Recharts
const getHexFromClass = (className: string) => {
  const map: Record<string, string> = {
    'text-red-500': '#ef4444',
    'text-blue-400': '#60a5fa',
    'text-blue-500': '#3b82f6',
    'text-cyan-500': '#06b6d4',
    'bg-yellow-500': '#eab308',
    'bg-blue-600': '#2563eb',
    'bg-cyan-500': '#06b6d4',
  }
  return map[className] || '#3b82f6' // Default to primary blue
}

export function SensorHistoryDialog({ id, name, currentValue, unit, colorClass }: SensorHistoryProps) {
  const [open, setOpen] = React.useState(false)
  const [data, setData] = React.useState<ChartDataPoint[]>([])
  const [loading, setLoading] = React.useState(false)

  React.useEffect(() => {
    if (open) {
      setLoading(true)
      FetchSensorHistory(id)
        .then((logs) => {
          if (logs) {
            const mappedData = logs.map(log => ({
              value: log.Value,
              createdAt: log.CreatedAt
            }))
            setData(mappedData)
          } else {
            setData([])
          }
        })
        .catch(err => {
          console.error("Failed to fetch history:", err)
          setData([])
        })
        .finally(() => setLoading(false))
    } else {
      setData([]) // Clear data when closed
    }
  }, [open, id])

  const hexColor = getHexFromClass(colorClass)

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-6 w-6 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={(e) => e.stopPropagation()}
        >
          <LineChart className="h-3 w-3 text-muted-foreground" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]" onClick={(e) => e.stopPropagation()}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span>{name}</span>
            <span className="text-xl ml-auto font-mono tabular-nums" style={{ color: hexColor }}>
              {currentValue} {unit}
            </span>
          </DialogTitle>
          <DialogDescription>
            该设备最近 120 次上报的数据波动趋势。
          </DialogDescription>
        </DialogHeader>
        <div className="h-[300px] w-full mt-4">
          {loading ? (
            <div className="h-full w-full flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground opacity-50" />
            </div>
          ) : (
            <SensorChart data={data} colorHex={hexColor} unit={unit} />
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
