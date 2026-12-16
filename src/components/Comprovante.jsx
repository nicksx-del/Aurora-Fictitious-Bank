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
    const LIMA = '#C8FF50', TXT = '#F0F6FC', CINZA = '#8B949E', PAINEL = '#161B22', BORDA = '#262C36'
    ctx.fillStyle = '#0B0C10'; ctx.fillRect(0, 0, W, H)
    const brilho = (x, y, r, cor) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, cor); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H) }
    brilho(W - 80, 120, 760, 'rgba(200,255,80,.16)')
    brilho(60, H - 80, 620, 'rgba(140,110,255,.12)')
    const [lume, logo] = await Promise.all([carregar(BASE + 'capi/aprovado.webp'), carregar(BASE + 'aurora-logo.png')])

    // topo: logo + chip
    const lw = 190, lh = logo.height * (lw / logo.width)
    ctx.drawImage(logo, 80, 96 - lh / 2, lw, lh)
    ctx.font = I(600, 26); const chip = 'Comprovante Pix', cw = ctx.measureText(chip).width + 48
    caixa(ctx, W - 80 - cw, 70, cw, 52, 26); ctx.strokeStyle = BORDA; ctx.lineWidth = 2; ctx.stroke()
    ctx.fillStyle = CINZA; ctx.textAlign = 'left'; ctx.fillText(chip, W - 80 - cw + 24, 105)

    // status + valor gigante
    ctx.fillStyle = LIMA; ctx.beginPath(); ctx.arc(94, 236, 11, 0, 7); ctx.fill()
    ctx.font = I(600, 32); ctx.fillText('Pix enviado', 120, 247)
    const [inteiro, cent] = brl(info.cents).split(',')
    // encolhe o valor até caber antes do selo da Lume
    let px = 160, iw, cw2
    do { ctx.font = T(800, px); iw = ctx.measureText(inteiro).width; ctx.font = T(800, px * 0.55); cw2 = ctx.measureText(',' + cent).width; px -= 6 } while (iw + cw2 > W - 72 - 370 && px > 60)
    px += 6
    ctx.fillStyle = TXT; ctx.font = T(800, px); ctx.fillText(inteiro, 72, 410)
    ctx.fillStyle = LIMA; ctx.font = T(800, px * 0.55); ctx.fillText(',' + cent, 72 + iw + 4, 410)
    ctx.fillStyle = CINZA; ctx.font = I(500, 28); ctx.fillText(info.data, 80, 472)

    // selo da Lume
    ctx.save(); ctx.translate(W - 205, 330); ctx.rotate(0.12)
    ctx.fillStyle = PAINEL; ctx.beginPath(); ctx.arc(0, 0, 150, 0, 7); ctx.fill()
    ctx.strokeStyle = LIMA; ctx.lineWidth = 6; ctx.setLineDash([14, 12]); ctx.beginPath(); ctx.arc(0, 0, 138, 0, 7); ctx.stroke(); ctx.setLineDash([])
    const sw = 210, sh = lume.height * (sw / lume.width); ctx.drawImage(lume, -sw / 2, -sh / 2 - 6, sw, sh)
    ctx.restore()

    // de -> para
    const BH = 190
    const bloco = (y, rot, nome, sub, destaque) => {
      caixa(ctx, 72, y, W - 144, BH, 40); ctx.fillStyle = PAINEL; ctx.fill(); ctx.strokeStyle = destaque ? 'rgba(200,255,80,.5)' : BORDA; ctx.lineWidth = 2; ctx.stroke()
      const ini = nome.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase()
      const cy = y + BH / 2
      ctx.fillStyle = destaque ? LIMA : '#2A303B'; ctx.beginPath(); ctx.arc(162, cy, 54, 0, 7); ctx.fill()
      ctx.fillStyle = destaque ? '#0B0C10' : TXT; ctx.font = T(800, 38); ctx.textAlign = 'center'; ctx.fillText(ini, 162, cy + 14)
      ctx.textAlign = 'left'; const tx = 250, max = W - 72 - tx - 40
      ctx.fillStyle = destaque ? LIMA : CINZA; ctx.font = I(600, 24); ctx.fillText(rot.toUpperCase(), tx, cy - 38)
      ctx.fillStyle = TXT; ctx.font = I(600, 42); ctx.fillText(cortar(ctx, nome, max), tx, cy + 12)
      ctx.fillStyle = CINZA; ctx.font = I(500, 26); ctx.fillText(cortar(ctx, sub, max), tx, cy + 54)
    }
    const Y1 = 560, GAP = 44
    bloco(Y1, 'De', info.de, 'Banco Aurora', false)
    bloco(Y1 + BH + GAP, 'Para', info.para, `${mascarar(info.chave)} · ${info.banco}`, true)
    const ay = Y1 + BH + GAP / 2
    ctx.fillStyle = '#0B0C10'; ctx.beginPath(); ctx.arc(W / 2, ay, 38, 0, 7); ctx.fill()
    ctx.strokeStyle = LIMA; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(W / 2, ay, 32, 0, 7); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(W / 2, ay - 16); ctx.lineTo(W / 2, ay + 16); ctx.moveTo(W / 2 - 12, ay + 4); ctx.lineTo(W / 2, ay + 16); ctx.lineTo(W / 2 + 12, ay + 4); ctx.stroke()

    // detalhes lado a lado
    const DY = Y1 + 2 * BH + GAP + 44, DW = (W - 144 - 24) / 2, DH = 150
    const det = (x, rot, val, mono, cor) => {
      caixa(ctx, x, DY, DW, DH, 32); ctx.fillStyle = PAINEL; ctx.fill(); ctx.strokeStyle = BORDA; ctx.lineWidth = 2; ctx.stroke()
      ctx.fillStyle = CINZA; ctx.font = I(600, 22); ctx.fillText(rot.toUpperCase(), x + 36, DY + 58)
      ctx.fillStyle = cor; ctx.font = mono ? '600 30px ui-monospace, "DejaVu Sans Mono", monospace' : I(600, 32); ctx.fillText(cortar(ctx, val, DW - 72), x + 36, DY + 106)
    }
    det(72, 'ID da transação', info.id, true, TXT)
    det(72 + DW + 24, 'Situação', '✓ Concluído', false, LIMA)

    // frase da Lume
    const FY = (DY + DH + H - 130) / 2 - 4 // centraliza entre os detalhes e o rodapé
    ctx.fillStyle = TXT; ctx.font = T(700, 46); ctx.textAlign = 'center'
    ctx.fillText('Prontinho, caiu na conta.', W / 2, FY)
    ctx.fillStyle = CINZA; ctx.font = I(500, 28); ctx.fillText('A Lume conferiu cada centavo.', W / 2, FY + 52)

    // rodapé
    ctx.strokeStyle = BORDA; ctx.lineWidth = 2; ctx.setLineDash([10, 10]); ctx.beginPath(); ctx.moveTo(80, H - 130); ctx.lineTo(W - 80, H - 130); ctx.stroke(); ctx.setLineDash([])
    ctx.textAlign = 'left'; ctx.fillStyle = CINZA; ctx.font = I(500, 24); ctx.fillText('Banco fictício · projeto de portfólio', 80, H - 70)
    ctx.textAlign = 'right'; ctx.fillStyle = LIMA; ctx.font = I(600, 24); ctx.fillText('aurora-fictitious-bank.vercel.app', W - 80, H - 70)
  } else {
    const TINTA = '#111111', CINZA = '#8A8A86', LINHA = '#E4E3DC', PAPEL = '#FBFAF6'
    // fundo + papel com borda serrilhada embaixo
    ctx.fillStyle = '#E7E5DD'; ctx.fillRect(0, 0, W, H)
    const PX = 44, PT = 44, PB = H - 70, Z = 22
    const papel = () => {
      ctx.beginPath(); ctx.moveTo(PX, PT); ctx.lineTo(W - PX, PT); ctx.lineTo(W - PX, PB)
      for (let x = W - PX; x > PX; x -= Z * 2) { ctx.lineTo(x - Z, PB + Z); ctx.lineTo(Math.max(PX, x - Z * 2), PB) }
      ctx.closePath()
    }
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.12)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 10; papel(); ctx.fillStyle = PAPEL; ctx.fill(); ctx.restore()
    const lume = await carregar(BASE + 'capi/smug.webp')
    const M = 110, R = W - M
    // topo
    ctx.textAlign = 'left'; ctx.fillStyle = TINTA; ctx.font = T(800, 46); ctx.fillText('Aurora', M, 150)
    ctx.fillStyle = '#9BCB2E'; ctx.beginPath(); ctx.arc(M + ctx.measureText('Aurora').width + 16, 138, 9, 0, 7); ctx.fill()
    ctx.textAlign = 'right'; ctx.fillStyle = CINZA; ctx.font = I(500, 26); ctx.fillText('Comprovante de Pix', R, 146)

    // valor: inteiro em tinta, centavos menores em cinza
    ctx.textAlign = 'left'; ctx.fillStyle = CINZA; ctx.font = I(600, 22); ctx.fillText('VALOR ENVIADO', M, 300)
    const [inteiro, cent] = brl(info.cents).split(',')
    let px = 150, iw, cw2
    do { ctx.font = T(700, px); iw = ctx.measureText(inteiro).width; ctx.font = T(700, px * 0.5); cw2 = ctx.measureText(',' + cent).width; px -= 6 } while (iw + cw2 > R - M && px > 60)
    px += 6
    const vy = 300 + px * 0.95
    ctx.fillStyle = TINTA; ctx.font = T(700, px); ctx.fillText(inteiro, M - 6, vy)
    ctx.fillStyle = CINZA; ctx.font = T(700, px * 0.5); ctx.fillText(',' + cent, M - 6 + iw + 4, vy)
    // selo de status
    const sy = vy + 46
    ctx.font = I(600, 24); const st = 'Concluído', stw = ctx.measureText(st).width + 70
    caixa(ctx, M, sy, stw, 48, 24); ctx.fillStyle = '#EAF6CF'; ctx.fill()
    ctx.fillStyle = '#4C6B0E'; ctx.beginPath(); ctx.arc(M + 26, sy + 24, 6, 0, 7); ctx.fill(); ctx.fillText(st, M + 44, sy + 32)
    ctx.textAlign = 'right'; ctx.fillStyle = CINZA; ctx.font = I(500, 24); ctx.fillText(info.data, R, sy + 32)

    // detalhes
    const rows = [['De', info.de], ['Para', info.para], ['Chave Pix', mascarar(info.chave)], ['Instituição', info.banco], ['ID da transação', info.id]]
    const top = sy + 120, fim = PB - 200, RH = (fim - top) / rows.length
    ctx.fillStyle = TINTA; ctx.fillRect(M, top - 2, R - M, 3)
    rows.forEach(([rot, val], i) => {
      const y = top + i * RH, mid = y + RH / 2 + 10
      ctx.textAlign = 'left'; ctx.fillStyle = CINZA; ctx.font = I(500, 28); ctx.fillText(rot, M, mid)
      ctx.textAlign = 'right'; ctx.fillStyle = TINTA
      ctx.font = rot.startsWith('ID') ? '500 28px ui-monospace, "DejaVu Sans Mono", monospace' : I(600, 32)
      ctx.fillText(cortar(ctx, val, (R - M) * 0.62), R, mid)
      if (i < rows.length - 1) { ctx.fillStyle = LINHA; ctx.fillRect(M, y + RH, R - M, 2) }
    })
    ctx.fillStyle = TINTA; ctx.fillRect(M, fim, R - M, 3)

    // rodapé com a Lume em marca d'água
    ctx.textAlign = 'left'; ctx.fillStyle = CINZA; ctx.font = I(500, 22)
    ctx.fillText('Banco fictício · sem valor real', M, fim + 92)
    ctx.fillStyle = TINTA; ctx.font = I(600, 22); ctx.fillText('aurora-fictitious-bank.vercel.app', M, fim + 128)
    const lw = 120, lh = lume.height * (lw / lume.width)
    ctx.save(); ctx.globalAlpha = 0.28; ctx.filter = 'grayscale(1) contrast(1.1)'
    ctx.drawImage(lume, R - lw + 10, fim + 150 - lh, lw, lh); ctx.restore()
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
