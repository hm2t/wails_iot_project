import { Home, Lightbulb, Thermometer, Shield, Settings, History, LayoutDashboard } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { cn } from '@/lib/utils'
import { ActivityLogDrawer } from '@/components/features/activity-log-drawer'

const navItems = [
  { label: '全部设备', icon: LayoutDashboard, active: true },
  { label: '灯光控制', icon: Lightbulb },
  { label: '传感器', icon: Thermometer },
  { label: '安防系统', icon: Shield },
]

const rooms = [
  '客厅', '厨房', '主卧', '次卧', '书房'
]

export function Sidebar() {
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
            <span className="font-medium">12</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-red-500" />
              活跃告警
            </span>
            <Badge variant="destructive" className="h-5 px-1.5 text-[10px]">2</Badge>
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
                  key={item.label}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md transition-colors",
                    item.active 
                      ? "bg-accent text-accent-foreground" 
                      : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
                  )}
                >
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </button>
              ))}
            </nav>
          </div>

          <div>
            <h3 className="px-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              房间
            </h3>
            <nav className="space-y-1">
              {rooms.map((room) => (
                <button
                  key={room}
                  className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-muted-foreground rounded-md transition-colors hover:bg-accent/50 hover:text-foreground"
                >
                  <Home className="h-4 w-4" />
                  {room}
                </button>
              ))}
            </nav>
          </div>
        </div>
      </ScrollArea>

      <Separator />

      <div className="p-4 space-y-1">
        <ActivityLogDrawer />
        <button className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-muted-foreground rounded-md hover:bg-accent/50 hover:text-foreground">
          <Settings className="h-4 w-4" />
          系统设置
        </button>
      </div>
    </aside>
  )
}
