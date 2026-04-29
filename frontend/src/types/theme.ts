export type ThemeMode = 'light' | 'dark'

export interface ThemeStore {
  isDark: boolean
  toggle: () => void
  setDark: (v: boolean) => void
}
