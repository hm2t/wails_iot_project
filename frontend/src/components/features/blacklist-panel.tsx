import { useEffect, useState } from 'react'
import { ShieldOff, X } from 'lucide-react'
import { GetBlacklist, RemoveFromBlacklist } from '@/../wailsjs/go/main/App'
import { Button } from '@/components/ui/button'

export function BlacklistPanel() {
  const [ids, setIds] = useState<string[]>([])
  const [open, setOpen] = useState(false)

  const refresh = async () => {
    const list = await GetBlacklist()
    setIds(list || [])
  }

  useEffect(() => {
    if (open) refresh()
  }, [open])

  const handleRemove = async (id: string) => {
    RemoveFromBlacklist(id)
    setIds(prev => prev.filter(i => i !== id))
  }

  if (ids.length === 0 && !open) return null

  return (
    <div className="px-3 py-2 border-t border-border">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 text-xs text-muted-foreground hover:text-foreground w-full"
      >
        <ShieldOff className="h-3 w-3" />
        <span>黑名单 ({ids.length})</span>
      </button>
      {open && (
        <div className="mt-2 space-y-1">
          {ids.length === 0 ? (
            <p className="text-xs text-muted-foreground">暂无黑名单设备</p>
          ) : (
            ids.map(id => (
              <div key={id} className="flex items-center justify-between text-xs bg-muted/50 rounded px-2 py-1">
                <span className="truncate">{id}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-5 w-5 text-muted-foreground hover:text-foreground"
                  onClick={() => handleRemove(id)}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            ))
          )}
          <Button variant="outline" size="sm" className="w-full text-xs h-7 mt-1" onClick={refresh}>
            刷新
          </Button>
        </div>
      )}
    </div>
  )
}
