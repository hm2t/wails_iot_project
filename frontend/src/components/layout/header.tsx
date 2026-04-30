import { Search, Wifi, WifiOff, Sun, Moon, Loader2, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useTheme } from '@/hooks/use-theme'
import { MQTTConnectionModal } from '@/components/features/mqtt-connection-modal'
import { useDeviceStore } from '@/stores/device-store'
import { ManualReconnect } from '@/../wailsjs/go/main/App'
import { cn } from '@/lib/utils'

export function Header({ 
  mqttModalOpen, 
  onMqttModalChange 
}: { 
  mqttModalOpen?: boolean, 
  onMqttModalChange?: (open: boolean) => void 
}) {
  const { isDark, toggle } = useTheme()
  const { searchQuery, setSearchQuery, mqttStatus } = useDeviceStore()

  const handleReconnect = async () => {
    try {
      await ManualReconnect()
    } catch (err) {
      console.error('Manual reconnect failed:', err)
    }
  }

  return (
    <header className="h-16 border-b bg-card flex items-center justify-between px-6 sticky top-0 z-30">
      <div className="flex items-center gap-4 flex-1">
        <h1 className="text-xl font-bold tracking-tight hidden md:block">Simple Wails IoT</h1>
        <div className="relative w-full max-w-sm ml-4">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="搜索设备、ID 或房间..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-9 bg-background"
          />
        </div>
      </div>
      
      <div className="flex items-center gap-3">
        {/* Connection Status Indicator */}
        <div className="flex items-center mr-2">
          {mqttStatus === 'connected' ? (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20">
              <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-medium text-emerald-600 uppercase">已在线</span>
            </div>
          ) : mqttStatus === 'connecting' ? (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-yellow-500/10 border border-yellow-500/20">
              <Loader2 className="h-3 w-3 text-yellow-600 animate-spin" />
              <span className="text-[10px] font-medium text-yellow-600 uppercase">连接中</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 pl-3 pr-1 py-1 rounded-full bg-destructive/10 border border-destructive/20">
              <WifiOff className="h-3 w-3 text-destructive" />
              <span className="text-[10px] font-medium text-destructive uppercase mr-1">已断开</span>
              <Button 
                variant="ghost" 
                size="icon" 
                onClick={handleReconnect}
                className="h-6 w-6 rounded-full hover:bg-destructive/20 text-destructive"
              >
                <RefreshCw className="h-3 w-3" />
              </Button>
            </div>
          )}
        </div>

        <MQTTConnectionModal open={mqttModalOpen} onOpenChange={onMqttModalChange} />
        
        <Button variant="ghost" size="icon" onClick={toggle} className="rounded-full">
          {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          <span className="sr-only">切换主题</span>
        </Button>
      </div>
    </header>
  )
}
