import { Search, Wifi, Sun, Moon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useTheme } from '@/hooks/use-theme'
import { MQTTConnectionModal } from '@/components/features/mqtt-connection-modal'

export function Header() {
  const { isDark, toggle } = useTheme()

  return (
    <header className="h-16 border-b bg-card flex items-center justify-between px-6 sticky top-0 z-30">
      <div className="flex items-center gap-4 flex-1">
        <h1 className="text-xl font-bold tracking-tight hidden md:block">Simple Wails IoT</h1>
        <div className="relative w-full max-w-sm ml-4">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="搜索设备..."
            className="pl-9 h-9 bg-background"
          />
        </div>
      </div>
      
      <div className="flex items-center gap-3">
        <MQTTConnectionModal />
        
        <Button variant="ghost" size="icon" onClick={toggle} className="rounded-full">
          {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          <span className="sr-only">切换主题</span>
        </Button>
      </div>
    </header>
  )
}
