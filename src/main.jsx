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

createRoot(document.getElementById('root')).render(
  <StrictMode><Router><BankProvider><App /></BankProvider></Router></StrictMode>
)
