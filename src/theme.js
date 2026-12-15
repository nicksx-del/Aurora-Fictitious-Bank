import { useState } from 'react'

const KEY = 'aurora.theme'
const read = () => { try { return localStorage.getItem(KEY) } catch { return null } }

export function initTheme() {
  const t = read() || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark')
  document.documentElement.dataset.theme = t
}

export function useTheme() {
  const [t, setT] = useState(document.documentElement.dataset.theme || 'dark')
  const alternar = () => {
    const n = t === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = n
    try { localStorage.setItem(KEY, n) } catch { /* sem armazenamento: vale só nesta visita */ }
    setT(n)
  }
  return [t, alternar]
}
