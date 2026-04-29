import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { ThemeStore } from '@/types/theme'

export const useThemeStore = create<ThemeStore>()(
  persist(
    (set) => ({
      isDark: true,
      toggle: () => set((state) => ({ isDark: !state.isDark })),
      setDark: (isDark) => set({ isDark }),
    }),
    {
      name: 'theme-store',
      partialize: (state) => ({ isDark: state.isDark }),
    }
  )
)
