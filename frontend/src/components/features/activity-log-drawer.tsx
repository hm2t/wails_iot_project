import { History } from 'lucide-react'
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

const mockLogs = [
  { id: 1, time: '10:24:05', action: '客厅灯光', status: '开启' },
  { id: 2, time: '10:15:30', action: '厨房温度', status: '24.5℃' },
  { id: 3, time: '09:45:12', action: '安防系统', status: '撤防' },
  { id: 4, time: '09:00:00', action: '系统启动', status: '成功' },
]

export function ActivityLogDrawer() {
  return (
    <Drawer>
      <DrawerTrigger asChild>
        <button className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-muted-foreground rounded-md hover:bg-accent/50 hover:text-foreground">
          <History className="h-4 w-4" />
          操作记录
        </button>
      </DrawerTrigger>
      <DrawerContent>
        <div className="mx-auto w-full max-w-sm">
          <DrawerHeader>
            <DrawerTitle>操作记录</DrawerTitle>
            <DrawerDescription>查看最近的物联网设备操作和传感器历史。</DrawerDescription>
          </DrawerHeader>
          <ScrollArea className="h-[300px] px-4">
            <div className="space-y-4">
              {mockLogs.map((log) => (
                <div key={log.id} className="flex justify-between items-center text-sm border-b pb-2 last:border-0">
                  <div className="flex flex-col">
                    <span className="font-medium">{log.action}</span>
                    <span className="text-xs text-muted-foreground">{log.time}</span>
                  </div>
                  <span className="text-accent-foreground bg-accent/20 px-2 py-0.5 rounded text-xs">
                    {log.status}
                  </span>
                </div>
              ))}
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
