import * as React from 'react'
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

export interface ChartDataPoint {
  value: number
  createdAt: string // RFC3339 format from Go
}

interface SensorChartProps {
  data: ChartDataPoint[]
  colorHex: string // e.g., "#ef4444" (Catppuccin Red)
  unit: string
}

export const SensorChart = React.memo(function SensorChart({ data, colorHex, unit }: SensorChartProps) {
  // Format data for Recharts
  const formattedData = React.useMemo(() => {
    return data.map((d) => {
      const date = new Date(d.createdAt)
      const timeString = `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
      return {
        ...d,
        timeLabel: timeString,
        timestamp: date.getTime(), // For potential sorting or unique keying
      }
    })
  }, [data])

  if (!formattedData || formattedData.length === 0) {
    return (
      <div className="h-full w-full flex items-center justify-center text-sm text-muted-foreground opacity-50">
        无历史数据
      </div>
    )
  }

  // Calculate dynamic Y-axis domain with a little padding
  const values = formattedData.map(d => d.value)
  const min = Math.floor(Math.min(...values))
  const max = Math.ceil(Math.max(...values))
  
  // Calculate a padding based on the range to ensure line isn't cut off
  const padding = Math.max((max - min) * 0.1, 1)

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={formattedData} margin={{ top: 5, right: 0, left: -25, bottom: 0 }}>
        <defs>
          <linearGradient id={`gradient-${colorHex.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={colorHex} stopOpacity={0.4} />
            <stop offset="95%" stopColor={colorHex} stopOpacity={0} />
          </linearGradient>
        </defs>
        <XAxis 
          dataKey="timeLabel" 
          axisLine={false} 
          tickLine={false} 
          tick={{ fontSize: 10, fill: 'currentColor', opacity: 0.5 }} 
          minTickGap={30}
        />
        <YAxis 
          domain={[min - padding, max + padding]} 
          axisLine={false} 
          tickLine={false} 
          tick={{ fontSize: 10, fill: 'currentColor', opacity: 0.5 }} 
          tickFormatter={(value) => value.toString()}
        />
        <Tooltip 
          contentStyle={{ 
            backgroundColor: 'hsl(var(--card))', 
            borderColor: 'hsl(var(--border))',
            borderRadius: '0.375rem',
            fontSize: '12px'
          }}
          itemStyle={{ color: colorHex, fontWeight: 500 }}
          formatter={(value: any) => [`${value}${unit}`, '数值']}
          labelStyle={{ color: 'hsl(var(--muted-foreground))', marginBottom: '4px' }}
        />
        <Area
          type="monotone"
          dataKey="value"
          stroke={colorHex}
          strokeWidth={2}
          fill={`url(#gradient-${colorHex.replace('#', '')})`}
          dot={false}
          activeDot={{ r: 4, fill: colorHex, stroke: 'hsl(var(--card))', strokeWidth: 2 }}
          animationDuration={300}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
})
