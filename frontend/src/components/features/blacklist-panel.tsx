import { useEffect, useState } from 'react'
import { ShieldOff, Trash2 } from 'lucide-react'
import { GetBlacklist, RemoveFromBlacklist } from '@/../wailsjs/go/main/App'
import { Button } from '@/components/ui/button'
import type { BlacklistEntry } from '@/types/device'
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'

export function BlacklistPanel() {
  const [entries, setEntries] = useState<BlacklistEntry[]>([])
  const [open, setOpen] = useState(false)
  const [confirmTarget, setConfirmTarget] = useState<BlacklistEntry | null>(null)

  const refresh = async () => {
    const list = await GetBlacklist()
    setEntries(list || [])
  }

  useEffect(() => {
    if (open) refresh()
  }, [open])

  const handleConfirmRemove = async () => {
    if (!confirmTarget) return
    RemoveFromBlacklist(confirmTarget.id)
    setEntries(prev => prev.filter(e => e.id !== confirmTarget.id))
    setConfirmTarget(null)
  }

  if (entries.length === 0 && !open) return null

  return (
    <div className="px-3 py-2 border-t border-border">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground w-full"
      >
        <ShieldOff className="h-3 w-3" />
        <span>黑名单 ({entries.length})</span>
      </button>
      {open && (
        <div className="mt-2 space-y-1">
          {entries.length === 0 ? (
            <p className="text-xs text-muted-foreground">暂无黑名单设备</p>
          ) : (
            entries.map(entry => (
              <div key={entry.id} className="flex items-center justify-between text-xs bg-muted/50 rounded px-2 py-1.5">
                <div className="flex flex-col min-w-0 flex-1 mr-2">
                  <span className="text-xs font-medium truncate">{entry.name || entry.id}</span>
                  <span className="text-[10px] text-muted-foreground">
                    {entry.room} · {entry.type}
                  </span>
                  <span className="text-[10px] text-muted-foreground">
                    删除于 {new Date(entry.deletedAt).toLocaleString()}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-5 w-5 shrink-0 text-muted-foreground hover:text-destructive"
                  onClick={() => setConfirmTarget(entry)}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            ))
          )}
          <Button variant="outline" size="sm" className="w-full text-xs h-7 mt-1" onClick={refresh}>
            刷新
          </Button>
        </div>
      )}
      <AlertDialog open={!!confirmTarget} onOpenChange={(open) => { if (!open) setConfirmTarget(null) }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>从黑名单中移除？</AlertDialogTitle>
            <AlertDialogDescription>
              确定将 <span className="font-semibold text-foreground">"{confirmTarget?.name || confirmTarget?.id}"</span> 从黑名单中移除吗？解除后设备可被重新发现。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={false} onClick={() => setConfirmTarget(null)}>取消</AlertDialogCancel>
            <Button variant="destructive" onClick={handleConfirmRemove}>确认解除</Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
