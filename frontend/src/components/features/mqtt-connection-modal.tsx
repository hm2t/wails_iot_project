import * as React from 'react'
import { Wifi, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { ConnectMQTT } from '@/../wailsjs/go/main/App'

export function MQTTConnectionModal() {
  const [connecting, setConnecting] = React.useState(false)
  const [status, setStatus] = React.useState<string | null>(null)

  const handleConnect = async () => {
    setConnecting(true)
    setStatus(null)
    try {
      const result = await ConnectMQTT()
      setStatus(result)
    } catch (err) {
      setStatus('连接失败: ' + err)
    } finally {
      setConnecting(false)
    }
  }

  return (
    <Dialog onOpenChange={(open) => !open && setStatus(null)}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Wifi className="h-4 w-4" />
          <span className="hidden sm:inline">连接 MQTT</span>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>连接 EMQX 物联网系统</DialogTitle>
          <DialogDescription>
            请输入 MQTT Broker 的连接参数。目前仅支持模拟连接。
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <label htmlFor="address" className="text-right text-sm font-medium">
              地址
            </label>
            <Input id="address" defaultValue="broker.emqx.io" className="col-span-3" readOnly />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <label htmlFor="port" className="text-right text-sm font-medium">
              端口
            </label>
            <Input id="port" defaultValue="1883" className="col-span-3" readOnly />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <label htmlFor="clientId" className="text-right text-sm font-medium">
              客户端 ID
            </label>
            <Input id="clientId" placeholder="wails-iot-client-001" className="col-span-3" />
          </div>
          {status && (
            <div className="col-span-4 p-2 bg-accent/50 rounded text-xs font-mono text-center">
              {status}
            </div>
          )}
        </div>
        <DialogFooter>
          <Button onClick={handleConnect} disabled={connecting}>
            {connecting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {connecting ? '正在连接...' : '测试连接'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
