import { useEffect, useState } from 'react'

// Light/dark theme: stored in localStorage and applied as <html data-theme="...">.
export function useTheme() {
  const [theme, setTheme] = useState(
    () => localStorage.getItem('theme') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'),
  )
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('theme', theme)
  }, [theme])
  return [theme, () => setTheme(theme === 'dark' ? 'light' : 'dark')]
}
