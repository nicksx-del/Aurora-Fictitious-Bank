import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { brl } from '../format.js'
import { mascarar } from './mascarar.js'

const BASE = import.meta.env.BASE_URL
const W = 1080, H = 1620

const carregar = (src) => new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = src })

function cortar(ctx, txt, max) {
  if (ctx.measureText(txt).width <= max) return txt
  while (txt && ctx.measureText(txt + '…').width > max) txt = txt.slice(0, -1)
  return txt + '…'
}

function caixa(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r) }

async function desenhar(estilo, info) {
  const c = document.createElement('canvas'); c.width = W; c.height = H
  const ctx = c.getContext('2d')
  await Promise.all(['500 40px "DM Sans"', '700 40px "DM Sans"', '800 40px "DM Sans"', '500 40px Inter', '600 40px Inter'].map((f) => document.fonts.load(f).catch(() => {})))
  const T = (peso, px) => `${peso} ${px}px "DM Sans", sans-serif`
  const I = (peso, px) => `${peso} ${px}px Inter, sans-serif`
  const linhas = [['Para', info.para], ['Chave', mascarar(info.chave)], ['Instituição', info.banco], ['De', info.de], ['Data', info.data], ['ID da transação', info.id]]

  if (estilo === 'divertido') {
    const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#7B61FF'); g.addColorStop(1, '#2A1670')
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
    // confete
    const cores = ['#C8FF50', '#FFC53D', '#FFFFFF', '#B9A8FF']
    for (let i = 0; i < 46; i++) {
      const x = (i * 197) % W, y = (i * 131) % 560 + 20, s = 10 + (i % 4) * 5
      ctx.save(); ctx.translate(x, y); ctx.rotate(i); ctx.fillStyle = cores[i % 4]; ctx.globalAlpha = 0.75
      i % 3 ? ctx.fillRect(-s / 2, -s / 4, s, s / 2) : (ctx.beginPath(), ctx.arc(0, 0, s / 2.5, 0, 7), ctx.fill()); ctx.restore()
    }
    const [lume, logo] = await Promise.all([carregar(BASE + 'capi/aprovado.webp'), carregar(BASE + 'aurora-logo.png')])
    const lw = 360, lh = lume.height * (lw / lume.width)
    ctx.drawImage(lume, (W - lw) / 2, 70, lw, lh)
    ctx.textAlign = 'center'; ctx.fillStyle = '#fff'
    ctx.font = T(800, 64); ctx.fillText('Pix enviado!', W / 2, 140 + lh)
    ctx.font = T(800, 120); ctx.fillStyle = '#C8FF50'; ctx.fillText(brl(info.cents), W / 2, 270 + lh)
    // cartão branco
    const y0 = 330 + lh, ch = 6 * 92 + 60
    ctx.shadowColor = 'rgba(0,0,0,.25)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16
    caixa(ctx, 70, y0, W - 140, ch, 44); ctx.fillStyle = '#fff'; ctx.fill()
    ctx.shadowColor = 'transparent'
    linhas.forEach(([a, b], i) => {
      const y = y0 + 70 + i * 92
      ctx.textAlign = 'left'; ctx.fillStyle = '#7A7490'; ctx.font = I(500, 30); ctx.fillText(a, 120, y)
      ctx.textAlign = 'right'; ctx.fillStyle = '#1B1530'; ctx.font = I(600, 32); ctx.fillText(cortar(ctx, b, 560), W - 120, y)
      if (i < 5) { ctx.fillStyle = '#EEEAF7'; ctx.fillRect(120, y + 34, W - 240, 2) }
    })
    ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.font = I(500, 30)
    ctx.fillText('A Lume conferiu tudo. Pode ficar tranquilo.', W / 2, y0 + ch + 70)
    const gw = 230, gh = logo.height * (gw / logo.width)
    ctx.drawImage(logo, (W - gw) / 2, H - 110 - gh, gw, gh)
    ctx.font = I(500, 24); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillText('Banco fictício · projeto de portfólio', W / 2, H - 50)
  } else {
    ctx.fillStyle = '#FAFAF7'; ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = '#111'; ctx.textAlign = 'left'
    ctx.font = T(800, 52); ctx.fillText('Aurora', 96, 150)
    ctx.fillStyle = '#9BCB2E'; ctx.beginPath(); ctx.arc(96 + ctx.measureText('Aurora').width + 18, 136, 10, 0, 7); ctx.fill()
    ctx.fillStyle = '#6B6B6B'; ctx.font = I(500, 30); ctx.fillText('Comprovante de transferência Pix', 96, 300)
    ctx.fillStyle = '#111'; ctx.font = T(700, 132); ctx.fillText(brl(info.cents), 90, 450)
    caixa(ctx, 96, 490, 330, 56, 28); ctx.fillStyle = '#EEF8D6'; ctx.fill()
    ctx.fillStyle = '#4C6B0E'; ctx.font = I(600, 26); ctx.fillText('✓  Transferência concluída', 122, 527)
    ctx.fillStyle = '#111'; ctx.fillRect(96, 600, W - 192, 3)
    linhas.forEach(([a, b], i) => {
      const y = 710 + i * 120
      ctx.textAlign = 'left'; ctx.fillStyle = '#8A8A8A'; ctx.font = I(500, 26); ctx.fillText(a.toUpperCase(), 96, y)
      ctx.fillStyle = '#111'; ctx.font = I(600, 36); ctx.fillText(cortar(ctx, b, W - 192), 96, y + 50)
      ctx.fillStyle = '#E6E6E0'; ctx.fillRect(96, y + 80, W - 192, 2)
    })
    ctx.fillStyle = '#8A8A8A'; ctx.font = I(500, 24)
    ctx.fillText('Banco fictício, sem valor real · projeto de portfólio', 96, H - 80)
  }
  return c
}

export default function Comprovante({ info, onFechar }) {
  const [estilo, setEstilo] = useState('divertido')
  const [canvas, setCanvas] = useState(null)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    let vivo = true
    setCanvas(null)
    desenhar(estilo, info).then((c) => vivo && setCanvas(c)).catch(() => vivo && setMsg('Não consegui montar o comprovante.'))
    return () => { vivo = false }
  }, [estilo, JSON.stringify(info)]) // eslint-disable-line react-hooks/exhaustive-deps

  const nome = `comprovante-pix-${info.id}.png`
  const blob = () => new Promise((ok) => canvas.toBlob(ok, 'image/png'))
  const baixar = async () => {
    const url = URL.createObjectURL(await blob())
    const a = Object.assign(document.createElement('a'), { href: url, download: nome }); a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  const compartilhar = async () => {
    const file = new File([await blob()], nome, { type: 'image/png' })
    if (navigator.canShare?.({ files: [file] })) {
      try { await navigator.share({ files: [file], title: 'Comprovante Pix' }) } catch { /* cancelou */ }
    } else { await baixar(); setMsg('Seu navegador não compartilha imagens, então baixei o arquivo.') }
  }

  return createPortal(
    <div className="pixmenu-fundo escuro" onClick={onFechar}>
      <div className="cobrar comprov" role="dialog" aria-modal="true" aria-label="Comprovante do Pix" onClick={(e) => e.stopPropagation()}>
        <i className="grab" />
        <div className="seg" role="group" aria-label="Estilo do comprovante">
          {[['divertido', 'Divertido'], ['minimal', 'Minimalista']].map(([id, t]) => (
            <button key={id} type="button" aria-pressed={estilo === id} onClick={() => setEstilo(id)}>{t}</button>
          ))}
        </div>
        <div className="comprov-prev">
          {canvas ? <img src={canvas.toDataURL('image/png')} alt={`Comprovante ${estilo === 'divertido' ? 'divertido' : 'minimalista'} do Pix de ${brl(info.cents)} para ${info.para}`} /> : <span className="muted">Montando…</span>}
        </div>
        {msg && <span className="muted" style={{ fontSize: 13 }}>{msg}</span>}
        <button type="button" className="btn" disabled={!canvas} onClick={compartilhar}>Compartilhar</button>
        <button type="button" className="link" disabled={!canvas} onClick={baixar}>Baixar imagem</button>
      </div>
    </div>,
    document.body,
  )
}
