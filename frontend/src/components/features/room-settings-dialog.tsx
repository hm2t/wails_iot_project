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
import { UpdateRoomAlias } from '@/../wailsjs/go/main/App'
import { useDeviceStore } from '@/stores/device-store'

interface RoomSettingsProps {
  location: string
  currentAlias: string
}

export function RoomSettingsDialog({ location, currentAlias }: RoomSettingsProps) {
  const [open, setOpen] = React.useState(false)
  const [alias, setAlias] = React.useState(currentAlias)
  const [saving, setSaving] = React.useState(false)
  const { updateRoomAliasLocal } = useDeviceStore()

  const handleSave = async () => {
    setSaving(true)
    try {
      await UpdateRoomAlias(location, alias)
      updateRoomAliasLocal(location, alias)
      setOpen(false)
    } catch (err) {
      console.error('Failed to update room alias:', err)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-5 w-5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity ml-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <Pencil className="h-3 w-3 text-muted-foreground" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]" onClick={(e) => e.stopPropagation()}>
        <DialogHeader>
          <DialogTitle>编辑房间别名</DialogTitle>
          <DialogDescription>
            为 MQTT 系统中提取的原始房间名称设置一个易于识别的本地化别名。
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="location" className="text-right">原始名称</Label>
            <Input id="location" value={location} className="col-span-3 bg-muted/50" readOnly />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="alias" className="text-right">房间别名</Label>
            <Input 
              id="alias" 
              value={alias} 
              onChange={(e) => setAlias(e.target.value)}
              placeholder="例如: 客厅, 主卧"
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
