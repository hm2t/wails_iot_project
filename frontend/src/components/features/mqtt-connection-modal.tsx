import * as React from 'react'
import { Wifi, Loader2, FileCode } from 'lucide-react'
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
import { Label } from '@/components/ui/label'
import { SaveAndConnect, SelectCertificate, GetConfig } from '@/../wailsjs/go/main/App'
import { config } from '@/../wailsjs/go/models'

export function MQTTConnectionModal({ open, onOpenChange }: { open?: boolean, onOpenChange?: (open: boolean) => void }) {
  const [connecting, setConnecting] = React.useState(false)
  const [status, setStatus] = React.useState<string | null>(null)
  
  const [formData, setFormData] = React.useState<config.MqttConfig>(new config.MqttConfig({
    address: 'broker.emqx.io',
    port: 1883,
    clientId: `wails-iot-${Math.floor(Math.random() * 1000)}`,
    username: '',
    password: '',
    certPath: '',
    autoConnect: true,
    system: 'smart_home'
  }))

  React.useEffect(() => {
    if (open) {
      GetConfig().then((cfg) => {
        if (cfg) {
          setFormData(new config.MqttConfig(cfg))
        }
      })
    }
  }, [open])

  const handleSelectCert = async () => {
    try {
      const path = await SelectCertificate()
      if (path) {
        setFormData(prev => new config.MqttConfig({ ...prev, certPath: path }))
      }
    } catch (err) {
      console.error('Failed to select certificate:', err)
    }
  }

  const handleConnect = async () => {
    setConnecting(true)
    setStatus(null)
    try {
      const result = await SaveAndConnect(formData)
      setStatus(result)
      setTimeout(() => {
        if (onOpenChange) onOpenChange(false)
      }, 1500)
    } catch (err: any) {
      setStatus('连接失败: ' + err)
    } finally {
      setConnecting(false)
    }
  }

  const updateField = (field: keyof config.MqttConfig, value: any) => {
    setFormData(prev => new config.MqttConfig({ ...prev, [field]: value }))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        {!open && (
          <Button variant="outline" size="sm" className="gap-2">
            <Wifi className="h-4 w-4" />
            <span className="hidden sm:inline">连接 MQTT</span>
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>连接 EMQX 物联网系统</DialogTitle>
          <DialogDescription>
            请输入 MQTT Broker 的连接参数。支持 TLS 证书和用户凭据。
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-5 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="system">系统名称 (System)</Label>
              <Input 
                id="system" 
                value={formData.system} 
                onChange={(e) => updateField('system', e.target.value)}
                placeholder="例如: smart_home"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="clientId">客户端 ID</Label>
              <Input 
                id="clientId" 
                value={formData.clientId} 
                onChange={(e) => updateField('clientId', e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="address">Broker 地址</Label>
              <Input 
                id="address" 
                value={formData.address} 
                onChange={(e) => updateField('address', e.target.value)}
                placeholder="broker.emqx.io"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="port">端口</Label>
              <Input 
                id="port" 
                type="number"
                value={formData.port} 
                onChange={(e) => updateField('port', parseInt(e.target.value))}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="username">用户名</Label>
              <Input 
                id="username" 
                value={formData.username} 
                onChange={(e) => updateField('username', e.target.value)}
                placeholder="可选"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">密码</Label>
              <Input 
                id="password" 
                type="password"
                value={formData.password} 
                onChange={(e) => updateField('password', e.target.value)}
                placeholder="可选"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="cert">客户端证书 (TLS/SSL)</Label>
            <div className="flex gap-2">
              <Input 
                id="cert" 
                value={formData.certPath} 
                placeholder="可选 .pem 或 .crt 证书"
                readOnly
                className="flex-1 text-xs bg-muted/30" 
              />
              <Button variant="secondary" size="sm" onClick={handleSelectCert} className="shrink-0">
                <FileCode className="h-4 w-4 mr-2" />
                选择文件
              </Button>
            </div>
          </div>

          {status && (
            <div className={`p-3 rounded-md text-xs font-mono text-center border ${
              status.includes('失败') 
                ? 'bg-destructive/10 text-destructive border-destructive/20' 
                : 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
            }`}>
              {status}
            </div>
          )}
        </div>
        <DialogFooter>
          <Button onClick={handleConnect} disabled={connecting} className="w-full">
            {connecting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {connecting ? '正在尝试连接...' : '保存并连接'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
