import { mesNome } from '../format.js'
import { caixa, carregar, compartilhar, cortar } from './imagem.js'

// imagem do resumo para compartilhar: só porcentagens e categoria, nunca valores em reais
export async function compartilharResumo(r) {
  const W = 1080, H = 1920, LIMA = '#C8FF50', TXT = '#F0F6FC', CINZA = '#A3A9B5'
  const c = document.createElement('canvas'); c.width = W; c.height = H
  const ctx = c.getContext('2d'), base = import.meta.env.BASE_URL
  const [lume, logo] = await Promise.all([carregar(base + 'capi/rei.webp'), carregar(base + 'aurora-logo.png'),
    ...['700 40px "DM Sans"', '500 40px Inter'].map((f) => document.fonts.load(f).catch(() => {}))])
  ctx.fillStyle = '#0B0C10'; ctx.fillRect(0, 0, W, H)
  const g = ctx.createRadialGradient(W / 2, 620, 0, W / 2, 620, 820); g.addColorStop(0, 'rgba(200,255,80,.24)'); g.addColorStop(1, 'rgba(200,255,80,0)')
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
  ctx.drawImage(logo, W / 2 - 130, 110, 260, logo.height * (260 / logo.width))
  ctx.textAlign = 'center'
  const escreve = (txt, y, fonte, cor, max = W - 160) => { ctx.font = fonte; ctx.fillStyle = cor; ctx.fillText(cortar(ctx, txt, max), W / 2, y) }
  escreve(`Meu mês de ${mesNome(r.mes)}`, 310, '700 76px "DM Sans", sans-serif', TXT)
  const lh = 640; ctx.drawImage(lume, W / 2 - (lume.width * (lh / lume.height)) / 2, 380, lume.width * (lh / lume.height), lh)
  const linhas = [['Onde mais gastei', `${r.top.cat} · ${r.top.pct}%`]]
  if (r.dif != null) linhas.push(['Comparado ao mês anterior', r.dif === 0 ? 'Igualzinho' : `${Math.abs(r.dif)}% ${r.dif < 0 ? 'a menos' : 'a mais'}`])
  linhas.push(['Compras no mês', String(r.compras)])
  linhas.forEach(([rot, val], i) => {
    const y = 1090 + i * 210
    caixa(ctx, 90, y, W - 180, 180, 44); ctx.fillStyle = '#161B22'; ctx.fill()
    escreve(rot, y + 66, '500 34px Inter, sans-serif', CINZA); escreve(val, y + 138, '700 60px "DM Sans", sans-serif', LIMA, W - 260)
  })
  escreve('Banco fictício · aurora-fictitious-bank.vercel.app', H - 90, '500 30px Inter, sans-serif', CINZA)
  await compartilhar(c, `resumo-aurora-${r.mes}.png`, 'Meu mês no Aurora')
}
