import { History, Loader2, Smartphone, Cpu, Activity } from 'lucide-react'
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from '@/components/ui/drawer'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Badge } from '@/components/ui/badge'
import * as React from 'react'
import { FetchOperationLogs } from '@/../wailsjs/go/main/App'
import { database } from '@/../wailsjs/go/models'

export function ActivityLogDrawer() {
  const [logs, setLogs] = React.useState<database.OperationLog[]>([])
  const [loading, setLoading] = React.useState(false)

  const loadLogs = async () => {
    setLoading(true)
    try {
      const result = await FetchOperationLogs()
      setLogs(result || [])
    } catch (err) {
      console.error('Failed to fetch logs:', err)
    } finally {
      setLoading(false)
    }
  }

  const getSourceIcon = (source: string) => {
    switch (source) {
      case 'APP': return <Smartphone className="h-3 w-3 mr-1" />
      case 'DEVICE': return <Cpu className="h-3 w-3 mr-1" />
      default: return <Activity className="h-3 w-3 mr-1" />
    }
  }

  const getSourceColor = (source: string) => {
    switch (source) {
      case 'APP': return 'bg-blue-500/10 text-blue-500 border-blue-500/20'
      case 'DEVICE': return 'bg-orange-500/10 text-orange-500 border-orange-500/20'
      default: return 'bg-muted text-muted-foreground'
    }
  }

  return (
    <Drawer onOpenChange={(open) => open && loadLogs()}>
      <DrawerTrigger asChild>
        <button className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-muted-foreground rounded-md hover:bg-accent/50 hover:text-foreground">
          <History className="h-4 w-4" />
          操作记录
        </button>
      </DrawerTrigger>
      <DrawerContent>
        <div className="mx-auto w-full max-w-md">
          <DrawerHeader>
            <DrawerTitle>操作记录</DrawerTitle>
            <DrawerDescription>实时监控系统指令来源与状态变更历史。</DrawerDescription>
          </DrawerHeader>
          <ScrollArea className="h-[450px] px-4">
            <div className="space-y-4">
              {loading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : logs.length === 0 ? (
                <div className="text-center py-8 text-sm text-muted-foreground">
                  暂无记录
                </div>
              ) : (
                logs.map((log, idx) => (
                  <div key={idx} className="flex flex-col gap-1 border-b pb-3 last:border-0">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className={`text-[10px] font-bold px-1.5 h-5 flex items-center ${getSourceColor(log.source)}`}>
                          {getSourceIcon(log.source)}
                          {log.source}
                        </Badge>
                        <span className="font-semibold text-sm">{log.action}</span>
                      </div>
                      <span className="text-[10px] text-muted-foreground tabular-nums">
                        {new Date(log.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex flex-col pl-1">
                      {log.deviceId && (
                        <span className="text-[10px] text-primary/80 font-mono">
                          ID: {log.deviceId}
                        </span>
                      )}
                      <span className="text-xs text-muted-foreground mt-0.5">
                        {log.detail}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </ScrollArea>
          <DrawerFooter>
            <DrawerClose asChild>
              <Button variant="outline">关闭</Button>
            </DrawerClose>
          </DrawerFooter>
        </div>
      </DrawerContent>
    </Drawer>
  )
}
