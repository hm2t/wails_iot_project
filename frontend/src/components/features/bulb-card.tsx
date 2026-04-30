import * as React from "react"
import { Lightbulb } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { cn } from "@/lib/utils"
import { ToggleDevice } from "@/../wailsjs/go/main/App"

interface BulbCardProps {
  id: string
  name: string
  room?: string
  isOn: boolean
}

export function BulbCard({ id, name, room, isOn }: BulbCardProps) {
  const handleToggle = (checked: boolean) => {
    ToggleDevice(id, checked)
  }

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div className="flex flex-col gap-0.5">
          <CardTitle className="text-sm font-medium">{name}</CardTitle>
          {room && <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{room}</p>}
        </div>
        <Lightbulb 
          className={cn(
            "h-5 w-5 transition-all duration-300",
            isOn ? "text-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.6)]" : "text-muted-foreground"
          )} 
        />
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between mt-4">
          <div className="flex flex-col">
            <span className="text-2xl font-bold">{isOn ? "开启" : "关闭"}</span>
            <Label htmlFor={`${id}-switch`} className="text-[10px] text-muted-foreground mt-1 cursor-pointer">
              {isOn ? "点击关闭" : "点击开启"}
            </Label>
          </div>
          <Switch
            id={`${id}-switch`}
            checked={isOn}
            onCheckedChange={handleToggle}
          />
        </div>
      </CardContent>
    </Card>
  )
}
