// desenho e compartilhamento de imagens feitas em canvas (comprovante do Pix e resumo do mês)
export const carregar = (src) => new Promise((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = erro; i.src = src })

export function cortar(ctx, txt, max) {
  if (ctx.measureText(txt).width <= max) return txt
  while (txt && ctx.measureText(txt + '…').width > max) txt = txt.slice(0, -1)
  return txt + '…'
}

export function caixa(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r) }

const paraBlob = (canvas) => new Promise((ok) => canvas.toBlob(ok, 'image/png'))

export async function baixar(canvas, nome) {
  const url = URL.createObjectURL(await paraBlob(canvas))
  const a = Object.assign(document.createElement('a'), { href: url, download: nome }); a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

// devolve false quando o navegador não compartilha imagens e o arquivo foi baixado
export async function compartilhar(canvas, nome, title) {
  const file = new File([await paraBlob(canvas)], nome, { type: 'image/png' })
  if (!navigator.canShare?.({ files: [file] })) { await baixar(canvas, nome); return false }
  try { await navigator.share({ files: [file], title }) } catch { /* cancelou */ }
  return true
}
