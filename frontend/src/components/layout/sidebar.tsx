import { Home, Lightbulb, Thermometer, Shield, Settings, LayoutDashboard, ShieldOff } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import { ActivityLogDrawer } from '@/components/features/activity-log-drawer'
import { BlacklistDialog } from '@/components/features/blacklist-dialog'
import { RoomSettingsDialog } from '@/components/features/room-settings-dialog'
import { useDeviceStore } from '@/stores/device-store'
import * as React from 'react'

const navItems = [
  { label: '全部设备', icon: LayoutDashboard, id: 'all' },
  { label: '灯光控制', icon: Lightbulb, id: 'light' },
  { label: '传感器', icon: Thermometer, id: 'sensor' },
  { label: '安防系统', icon: Shield, id: 'security' },
]

export function Sidebar() {
  const { 
    lights, 
    sensors, 
    activeCategory, 
    setActiveCategory, 
    activeRoom, 
    setActiveRoom,
    getRoomDisplayName
  } = useDeviceStore()

  // Extract unique rooms (locations) from discovered devices
  const rooms = React.useMemo(() => {
    const allLocations = [
      ...lights.map(l => l.room),
      ...sensors.map(s => s.room)
    ].filter(Boolean) as string[]
    
    return Array.from(new Set(allLocations)).sort()
  }, [lights, sensors])

  const onlineCount = lights.filter(l => l.isOn).length + sensors.length // Simplified

  return (
    <aside className="w-64 border-r bg-card flex flex-col hidden lg:flex">
      <div className="p-6">
        <h2 className="text-lg font-semibold mb-4">状态概览</h2>
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-green-500" />
              在线设备
            </span>
            <span className="font-medium">{onlineCount}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-red-500" />
              活跃告警
            </span>
            <Badge variant="destructive" className="h-5 px-1.5 text-[10px]">0</Badge>
          </div>
        </div>
      </div>
      
      <Separator />
      
      <ScrollArea className="flex-1 px-4">
        <div className="py-4 space-y-6">
          <div>
            <h3 className="px-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              分类
            </h3>
            <nav className="space-y-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveCategory(item.id)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors",
                    activeCategory === item.id 
                      ? "bg-accent text-accent-foreground shadow-sm" 
                      : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </button>
              ))}
            </nav>
          </div>

          {rooms.length > 0 && (
            <div>
              <div className="flex items-center justify-between px-2 mb-2">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  房间
                </h3>
                {activeRoom && (
                  <button 
                    onClick={() => setActiveRoom(null)}
                    className="text-[10px] text-primary hover:underline"
                  >
                    重置
                  </button>
                )}
              </div>
              <nav className="space-y-1">
                {rooms.map((room) => {
                  const displayName = getRoomDisplayName(room)
                  return (
                    <div key={room} className="flex items-center group relative">
                      <button
                        onClick={() => setActiveRoom(activeRoom === room ? null : room)}
                        className={cn(
                          "w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors",
                          activeRoom === room
                            ? "bg-primary/10 text-primary"
                            : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
                        )}
                      >
                        <Home className="h-4 w-4" />
                        <span className="truncate pr-6">{displayName}</span>
                      </button>
                      <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center">
                        <RoomSettingsDialog location={room} currentAlias={displayName === room ? '' : displayName} />
                      </div>
                    </div>
                  )
                })}
              </nav>
            </div>
          )}
        </div>
      </ScrollArea>

      <Separator />

      <div className="p-4 space-y-1">
        <BlacklistDialog>
          <button className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-muted-foreground rounded-md hover:bg-accent/50 hover:text-foreground">
            <ShieldOff className="h-4 w-4" />
            黑名单
          </button>
        </BlacklistDialog>
        <ActivityLogDrawer />
        <button className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-muted-foreground rounded-md hover:bg-accent/50 hover:text-foreground">
          <Settings className="h-4 w-4" />
          系统设置
        </button>
      </div>
    </aside>
  )
}
