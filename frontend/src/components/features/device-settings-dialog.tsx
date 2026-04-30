import * as React from 'react'
import { Pencil, Loader2 } from 'lucide-react'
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
import { UpdateDeviceName } from '@/../wailsjs/go/main/App'
import { useDeviceStore } from '@/stores/device-store'

interface DeviceSettingsProps {
  id: string
  currentName: string
}

export function DeviceSettingsDialog({ id, currentName }: DeviceSettingsProps) {
  const [open, setOpen] = React.useState(false)
  const [name, setName] = React.useState(currentName)
  const [saving, setSaving] = React.useState(false)
  const { updateDeviceNameLocal } = useDeviceStore()

  const handleSave = async () => {
    setSaving(true)
    try {
      await UpdateDeviceName(id, name)
      updateDeviceNameLocal(id, name)
      setOpen(false)
    } catch (err) {
      console.error('Failed to update device name:', err)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="h-6 w-6 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
          <Pencil className="h-3 w-3 text-muted-foreground" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>编辑设备信息</DialogTitle>
          <DialogDescription>
            为您的设备设置一个易于识别的别名。别名将保存在本地数据库中。
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="id" className="text-right">设备 ID</Label>
            <Input id="id" value={id} className="col-span-3 bg-muted/50" readOnly />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">设备名称</Label>
            <Input 
              id="name" 
              value={name} 
              onChange={(e) => setName(e.target.value)}
              className="col-span-3" 
            />
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleSave} disabled={saving}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            保存修改
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
