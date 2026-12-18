import { useEffect } from 'react'
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { useBank } from './store.jsx'
import TabBar from './components/TabBar.jsx'
import Sidebar from './components/Sidebar.jsx'
import Skeleton from './components/Skeleton.jsx'
import Lume from './components/Lume.jsx'
import AvisoPC from './components/AvisoPC.jsx'
import Login from './pages/Login.jsx'
import Inicio from './pages/Inicio.jsx'
import Extrato from './pages/Extrato.jsx'
import Pix from './pages/Pix.jsx'
import Gastos from './pages/Gastos.jsx'
import Cartoes from './pages/Cartoes.jsx'
import Cofrinhos from './pages/Cofrinhos.jsx'
import Boleto from './pages/Boleto.jsx'
import Recarga from './pages/Recarga.jsx'
import Investimentos from './pages/Investimentos.jsx'
import Perfil from './pages/Perfil.jsx'
import NaoEncontrado from './pages/NaoEncontrado.jsx'

const ORDEM = ['/', '/extrato', '/pix', '/gastos', '/cartoes', '/cofrinhos']
let ultima = '/'

const TITULOS = { '/': 'Início', '/extrato': 'Extrato', '/pix': 'Pix', '/gastos': 'Gastos', '/cartoes': 'Cartões', '/cofrinhos': 'Cofrinhos' }

function Protegido({ tabs }) {
  const { logged, data, loadError, carregar } = useBank()
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
    document.title = `${TITULOS[pathname] || 'Aurora'} · Aurora`
    const h = document.querySelector('.route h1') // leitor de tela anuncia a nova tela
    if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }) }
  }, [pathname])
  if (!logged) return <Navigate to="/login" replace />
  if (loadError) return (
    <div className="erro-box" role="alert">
      <Lume mood="susto" size={110} />
      <h1 className="title sm">Opa, tropecei aqui</h1>
      <p className="muted" style={{ margin: 0, fontSize: 14 }}>{loadError}</p>
      <button type="button" className="btn sm" onClick={carregar}>Tentar de novo</button>
    </div>
  )
  if (!data) return <Skeleton />
  const dir = ORDEM.indexOf(pathname) >= ORDEM.indexOf(ultima) ? 'dir' : 'esq'
  ultima = pathname
  return (
    <>
      <Sidebar />
      <div className="main">
        <div className={`route ${dir}`} key={pathname}><Outlet /></div>
        {tabs && <TabBar />}
      </div>
    </>
  )
}

export default function App() {
  const { logged } = useBank()
  useEffect(() => {
    const toque = (e) => e.target.closest?.('.btn,.pillbtn,.pill,.circle') && navigator.vibrate?.(8)
    addEventListener('pointerdown', toque)
    return () => removeEventListener('pointerdown', toque)
  }, [])
  return (
    <AvisoPC>
    <div className="app">
      <Routes>
        <Route path="/login" element={logged ? <Navigate to="/" replace /> : <Login />} />
        <Route element={<Protegido tabs />}>
          <Route path="/" element={<Inicio />} />
          <Route path="/extrato" element={<Extrato />} />
          <Route path="/cartoes" element={<Cartoes />} />
          <Route path="/cofrinhos" element={<Cofrinhos />} />
          <Route path="/gastos" element={<Gastos />} />
        </Route>
        <Route element={<Protegido />}>
          <Route path="/pix" element={<Pix />} />
          <Route path="/boleto" element={<Boleto />} />
          <Route path="/recarga" element={<Recarga />} />
          <Route path="/investimentos" element={<Investimentos />} />
          <Route path="/perfil" element={<Perfil />} />
        </Route>
        <Route path="*" element={<NaoEncontrado />} />
      </Routes>
    </div>
    </AvisoPC>
  )
}
