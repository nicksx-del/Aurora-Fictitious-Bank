import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useBank } from '../store.jsx'
import Icon from '../icons.jsx'
import { chaveDoQr, lerColado } from '../pixqr.js'

const ITENS = [['/', 'Início', 'casa'], ['/extrato', 'Extrato', 'extrato'], ['/pix', 'Pix', 'pix'], ['/cartoes', 'Cartões', 'cartao'], ['/cofrinhos', 'Cofrinhos', 'cofre']]
export const vistos = { get: () => { try { return +localStorage.getItem('aurora.vistos') || 0 } catch { return 0 } }, set: (n) => { try { localStorage.setItem('aurora.vistos', n) } catch { /* sem storage */ } } }

const vibra = (ms) => navigator.vibrate?.(ms)

// segurar o Pix abre atalhos em leque
// leque de atalhos: abre segurando o Pix; arraste até uma opção e solte (ou toque nela)
const ACOES = [['pagar', 'Pagar', 'pix', '-162deg'], ['qr', 'Escanear QR', 'qr', '-114deg'], ['cobrar', 'Cobrar', 'salario', '-66deg'], ['colar', 'Copia e cola', 'extrato', '-18deg']]
function AtalhosPix({ fechar, fazer, hover }) {
  return (
    <div className="pixmenu-fundo" onClick={fechar}>
      <div className="pixmenu" role="menu" aria-label="Atalhos do Pix" onClick={(e) => e.stopPropagation()}>
        {ACOES.map(([id, l, ic, a], i) => (
          <button key={id} type="button" role="menuitem" data-acao={id} className={hover === id ? 'hover' : ''} style={{ '--a': a, '--i': i }} onClick={() => fazer(id)}>
            <Icon n={ic} size={20} /><span>{l}</span>
          </button>
        ))}
        <span className="pixdica">{hover ? 'Solte para escolher' : 'Arraste até uma opção'}</span>
      </div>
    </div>
  )
}

// câmera + BarcodeDetector (Chrome/Android); onde não existe, avisa e oferece o copia e cola
export function Scanner({ fechar }) {
  const nav = useNavigate()
  const video = useRef(null)
  const [msg, setMsg] = useState('Aponte para o QR code do Pix')
  const [ok, setOk] = useState(false)
  const [parado, setParado] = useState(false)
  useEffect(() => {
    let stream, raf, vivo = true
    ;(async () => {
      if (!('BarcodeDetector' in window)) { setParado(true); setMsg('Este navegador não lê QR code. Use o Copia e cola.'); return }
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
        if (!vivo) return stream.getTracks().forEach((t) => t.stop())
        video.current.srcObject = stream; await video.current.play()
        const det = new window.BarcodeDetector({ formats: ['qr_code'] })
        const ler = async () => {
          if (!vivo) return
          try {
            const [r] = await det.detect(video.current)
            const pix = r && chaveDoQr(r.rawValue)
            if (pix) { setOk(true); vibra([20, 40, 20]); setMsg('QR lido!'); setTimeout(() => { fechar(); nav('/pix', { state: pix }) }, 500); return }
            if (r) setMsg('Esse QR não é de Pix')
          } catch { /* quadro ruim: tenta o próximo */ }
          raf = requestAnimationFrame(ler)
        }
        ler()
      } catch { setParado(true); setMsg('Sem acesso à câmera. Permita a câmera nas configurações do navegador.') }
    })()
    return () => { vivo = false; cancelAnimationFrame(raf); stream?.getTracks().forEach((t) => t.stop()) }
  }, [fechar, nav])
  return (
    <div className="scanner" role="dialog" aria-modal="true" aria-label="Escanear QR code">
      <video ref={video} playsInline muted />
      <div className={'mira' + (ok ? ' ok' : '') + (parado ? ' parado' : '')}><i /><i /><i /><i /><b className="linha" /></div>
      <p className="scanmsg" aria-live="polite">{msg}</p>
      <button type="button" className="circle fechar" onClick={fechar} aria-label="Fechar">✕</button>
    </div>
  )
}

export function Cobrar({ nome, fechar }) {
  const chave = nome.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '') + '@aurora.pix' // fictícia
  const [ok, setOk] = useState(false)
  const copiar = async () => { try { await navigator.clipboard.writeText(chave); setOk(true); vibra(8); setTimeout(() => setOk(false), 1500) } catch { /* sem permissão */ } }
  return (
    <div className="pixmenu-fundo escuro" onClick={fechar}>
      <div className="cobrar" role="dialog" aria-modal="true" aria-label="Cobrar com Pix" onClick={(e) => e.stopPropagation()}>
        <i className="grab" />
        <b style={{ fontSize: 18 }}>Cobrar com Pix</b>
        <span className="muted" style={{ fontSize: 14 }}>Mande sua chave para quem vai te pagar.</span>
        <div className="linhad"><span className="stack" style={{ gap: 2 }}><em>Sua chave</em><b>{chave}</b></span><button type="button" className="copiar" onClick={copiar}>{ok ? 'Copiado ✓' : 'Copiar'}</button></div>
        <span className="muted" style={{ fontSize: 12 }}>Chave fictícia, projeto de portfólio.</span>
        <button type="button" className="btn" onClick={fechar}>Pronto</button>
      </div>
    </div>
  )
}

export default function TabBar() {
  const { pathname } = useLocation()
  const { data } = useBank()
  const idx = ITENS.findIndex(([to]) => to === pathname)
  if (!vistos.get()) vistos.set(data.tx.length) // primeiro acesso: nada é "novo"
  const novos = pathname === '/extrato' ? 0 : data.tx.length - vistos.get()
  // some ao rolar para baixo, volta ao rolar para cima (ou perto do fim da página)
  const [oculta, setOculta] = useState(false)
  useEffect(() => {
    let y0 = scrollY
    const f = () => {
      const y = scrollY, fim = y + innerHeight > document.documentElement.scrollHeight - 40
      if (Math.abs(y - y0) > 8) { setOculta(y > y0 && y > 80 && !fim); y0 = y }
    }
    addEventListener('scroll', f, { passive: true })
    return () => removeEventListener('scroll', f)
  }, [])
  useEffect(() => setOculta(false), [pathname])

  // segurar o Pix (~0,4 s) abre o leque; arrastar escolhe; soltar executa ou fecha. Toque curto navega normal
  const nav = useNavigate()
  const [menu, setMenu] = useState(false)
  const [cobrar, setCobrar] = useState(false)
  const [scan, setScan] = useState(false)
  const [hover, setHover] = useState(null)
  const t = useRef(null), abriu = useRef(false), hv = useRef(null)
  const fazer = async (id) => {
    setMenu(false); setHover(null); vibra(12)
    if (id === 'pagar') nav('/pix', { state: { direto: true } })
    if (id === 'qr') setScan(true)
    if (id === 'cobrar') setCobrar(true)
    if (id === 'colar') {
      let t = ''
      try { t = await navigator.clipboard.readText() } catch { /* sem permissão: abre vazio */ }
      nav('/pix', { state: { ...lerColado(t), direto: true } })
    }
  }
  const move = (e) => {
    const id = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-acao]')?.dataset.acao || null
    if (id !== hv.current) { hv.current = id; setHover(id); if (id) vibra(6) }
  }
  const up = () => {
    removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up)
    const id = hv.current; hv.current = null
    if (id) fazer(id); else { setMenu(false); setHover(null) }
  }
  const segura = () => {
    abriu.current = false
    t.current = setTimeout(() => {
      abriu.current = true; setMenu(true); vibra(18)
      addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up)
    }, 400)
  }
  const solta = () => clearTimeout(t.current)
  const fecharScan = useRef(() => setScan(false)).current

  return (
    <nav className={'tabs v2' + (oculta ? ' oculta' : '')} aria-label="Navegação principal" style={{ '--idx': idx }}>
      <i className="fundo-barra" aria-hidden="true" />
      {idx >= 0 && idx !== 2 && <><span className="bolha" aria-hidden="true" /><span className="brilho" aria-hidden="true" /></>}
      {ITENS.map(([to, label, ic]) => (
        <NavLink key={to} data-ic={ic} to={to} end className={to === '/pix' ? 'fab' + (menu ? ' aberto' : '') : undefined}
          onClick={(e) => { if (to === '/pix' && abriu.current) { e.preventDefault(); abriu.current = false; return } vibra(10) }}
          {...(to === '/pix' ? { onPointerDown: segura, onPointerUp: solta, onContextMenu: (e) => e.preventDefault(), 'aria-haspopup': 'menu' } : {})}>
          <span className="i">{to === '/pix' ? <i className="pixlogo" aria-hidden="true" style={{ "--logo": `url(${import.meta.env.BASE_URL}pix-simbolo.png)` }} /> : <Icon n={ic} size={22} />}{to === '/extrato' && novos > 0 && <b className="badge" aria-label={`${novos} novas`}>{novos > 9 ? '9+' : novos}</b>}</span>
          <span className="rot">{label}</span>
        </NavLink>
      ))}
      {/* portal: o filtro da barra prenderia o position:fixed dentro dela */}
      {menu && createPortal(<AtalhosPix fechar={() => setMenu(false)} fazer={fazer} hover={hover} />, document.body)}
      {scan && createPortal(<Scanner fechar={fecharScan} />, document.body)}
      {cobrar && createPortal(<Cobrar nome={data.user.nome} fechar={() => setCobrar(false)} />, document.body)}
    </nav>
  )
}
