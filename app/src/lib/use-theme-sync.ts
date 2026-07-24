import { useEffect } from 'react'
import { useProgressStore } from '@/lib/store'

export function useThemeSync(): void {
  const themeMode = useProgressStore((s) => s.settings.themeMode)
  useEffect(() => {
    const root = document.documentElement
    if (themeMode === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
  }, [themeMode])
}
