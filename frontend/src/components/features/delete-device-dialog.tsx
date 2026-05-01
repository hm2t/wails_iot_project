import * as React from 'react'
import { Trash2 } from 'lucide-react'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { DeleteDevice } from '@/../wailsjs/go/main/App'

interface DeleteDeviceProps {
  id: string
  name: string
}

export function DeleteDeviceDialog({ id, name }: DeleteDeviceProps) {
  const [open, setOpen] = React.useState(false)
  const [deleting, setDeleting] = React.useState(false)

  const handleDelete = async () => {
    setDeleting(true)
    try {
      await DeleteDevice(id)
      setOpen(false)
    } catch (err) {
      console.error("Failed to delete device:", err)
    } finally {
      setDeleting(false)
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 text-destructive hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={(e) => {
            e.stopPropagation()
          }}
        >
          <Trash2 className="h-3 w-3" />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent onClick={(e) => e.stopPropagation()}>
        <AlertDialogHeader>
          <AlertDialogTitle>删除设备 {name}？</AlertDialogTitle>
          <AlertDialogDescription>
            确定要删除设备 <span className="font-semibold text-foreground">"{name}"</span> 吗？
            此操作将永久移除该设备及其所有传感器历史和操作日志，且不可撤销。
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleting} onClick={(e) => e.stopPropagation()}>取消</AlertDialogCancel>
          <Button
            variant="destructive"
            disabled={deleting}
            onClick={async (e) => {
              e.stopPropagation()
              await handleDelete()
            }}
          >
            {deleting ? "删除中..." : "确认删除"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
