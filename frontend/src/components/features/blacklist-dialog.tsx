import { useEffect, useState } from 'react'
import { GetBlacklist, RemoveFromBlacklist, RemoveAllFromBlacklist } from '@/../wailsjs/go/main/App'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import type { BlacklistEntry } from '@/types/device'

export function BlacklistDialog({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const [entries, setEntries] = useState<BlacklistEntry[]>([])
  const [confirmTarget, setConfirmTarget] = useState<BlacklistEntry | null>(null)
  const [confirmClearAll, setConfirmClearAll] = useState(false)

  const refresh = async () => {
    const list = await GetBlacklist()
    setEntries(list || [])
  }

  useEffect(() => {
    if (open) refresh()
  }, [open])

  const handleRemove = async () => {
    if (!confirmTarget) return
    await RemoveFromBlacklist(confirmTarget.id)
    setEntries(prev => prev.filter(e => e.id !== confirmTarget.id))
    setConfirmTarget(null)
  }

  const handleClearAll = async () => {
    await RemoveAllFromBlacklist()
    setEntries([])
    setConfirmClearAll(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>黑名单管理</DialogTitle>
          <DialogDescription>
            被屏蔽的设备不会被自动重新发现
          </DialogDescription>
        </DialogHeader>

        {/* Table or Empty State */}
        {entries.length === 0 ? (
          <div className="py-8 text-center text-sm text-muted-foreground">
            黑名单为空
          </div>
        ) : (
          <div className="max-h-80 overflow-y-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-xs text-muted-foreground">
                  <th className="pb-2 font-medium">设备名称</th>
                  <th className="pb-2 font-medium">设备 ID</th>
                  <th className="pb-2 font-medium">房间</th>
                  <th className="pb-2 font-medium">类型</th>
                  <th className="pb-2 font-medium">删除时间</th>
                  <th className="pb-2 font-medium w-16">操作</th>
                </tr>
              </thead>
              <tbody>
                {entries.map(entry => (
                  <tr key={entry.id} className="border-b last:border-0">
                    <td className="py-2 pr-2">{entry.name || entry.id}</td>
                    <td className="py-2 pr-2 text-muted-foreground font-mono text-xs">{entry.id}</td>
                    <td className="py-2 pr-2">{entry.room}</td>
                    <td className="py-2 pr-2">{entry.type}</td>
                    <td className="py-2 pr-2 text-xs text-muted-foreground whitespace-nowrap">
                      {new Date(entry.deletedAt).toLocaleString()}
                    </td>
                    <td className="py-2">
                      <Button
                        variant="destructive"
                        size="sm"
                        className="h-7 text-xs"
                        onClick={() => setConfirmTarget(entry)}
                      >
                        移出
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer with Clear All button */}
        {entries.length > 0 && (
          <div className="flex justify-end">
            <Button
              variant="outline"
              size="sm"
              className="text-xs"
              onClick={() => setConfirmClearAll(true)}
            >
              全部清空
            </Button>
          </div>
        )}
      </DialogContent>

      {/* AlertDialog: Remove single entry */}
      <AlertDialog open={!!confirmTarget} onOpenChange={(open) => { if (!open) setConfirmTarget(null) }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>从黑名单中移除？</AlertDialogTitle>
            <AlertDialogDescription>
              确定将 <span className="font-semibold text-foreground">"{confirmTarget?.name || confirmTarget?.id}"</span> 移出黑名单吗？解除后设备可被重新发现。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setConfirmTarget(null)}>取消</AlertDialogCancel>
            <Button variant="destructive" onClick={handleRemove}>确认移出</Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* AlertDialog: Clear all */}
      <AlertDialog open={confirmClearAll} onOpenChange={setConfirmClearAll}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>清空所有黑名单？</AlertDialogTitle>
            <AlertDialogDescription>
              确定要清空整个黑名单吗？所有被屏蔽的设备将被允许重新自动发现。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setConfirmClearAll(false)}>取消</AlertDialogCancel>
            <Button variant="destructive" onClick={handleClearAll}>确认清空</Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Dialog>
  )
}
