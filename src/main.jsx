import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, MemoryRouter } from 'react-router-dom'
import { BankProvider } from './store.jsx'
import App from './App.jsx'
import { initTheme } from './theme.js'
import './styles.css'

initTheme()

// Artifact do claude.ai não aceita rota no endereço: lá o build usa roteamento em memória.
const Router = import.meta.env.VITE_ROUTER === 'memory' ? MemoryRouter : BrowserRouter

// guarda o convite de instalação do Chrome para o cartão "Instale o Aurora" usar depois
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); window.__instalar = e; dispatchEvent(new Event('aurora-instalar')) })

// PWA: só no site publicado (no artifact do claude.ai o service worker não funciona)
if (import.meta.env.PROD && import.meta.env.VITE_ROUTER !== 'memory' && 'serviceWorker' in navigator) {
  addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}))
}

createRoot(document.getElementById('root')).render(
  <StrictMode><Router><BankProvider><App /></BankProvider></Router></StrictMode>
)
