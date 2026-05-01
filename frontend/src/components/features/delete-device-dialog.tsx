import * as React from 'react'
import { Trash2 } from 'lucide-react'
import {
  AlertDialog,
  AlertDialogAction,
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

  const handleDelete = async () => {
    try {
      await DeleteDevice(id)
      setOpen(false)
    } catch (err) {
      console.error("Failed to delete device:", err)
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity absolute bottom-2 right-2"
          onClick={(e) => {
            e.stopPropagation()
          }}
        >
          <Trash2 className="h-4 w-4" />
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
          <AlertDialogCancel onClick={(e) => e.stopPropagation()}>取消</AlertDialogCancel>
          <AlertDialogAction 
            onClick={(e) => {
              e.stopPropagation()
              handleDelete()
            }}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            确认删除
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
