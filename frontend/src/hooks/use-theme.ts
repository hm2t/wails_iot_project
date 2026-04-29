import { useEffect } from 'react'
import { useThemeStore } from '@/stores/theme-store'

export function useTheme() {
  const isDark = useThemeStore((state) => state.isDark)
  const toggle = useThemeStore((state) => state.toggle)
  const setDark = useThemeStore((state) => state.setDark)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark)
  }, [isDark])

  return { isDark, toggle, setDark }
}
