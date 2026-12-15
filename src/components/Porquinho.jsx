import { useEffect, useRef, useState } from 'react'

// Porquinho de vidro (artes geradas no Figma, uma por humor) com moeda caindo, respingo e chacoalhar.
const humor = (p) => (p >= 1 ? 'euforico' : p >= 0.6 ? 'feliz' : p >= 0.15 ? 'ok' : 'triste')
const SRC = (h) => `${import.meta.env.BASE_URL}capi/pv-${h}.webp`
// altura aproximada da superfície do líquido em cada arte (% do topo), onde o respingo acontece
const SUP = { triste: 78, ok: 60, feliz: 50, euforico: 30 }

export default function Porquinho({ p, n, entrou, saiu, rotulo, onChacoalhar }) {
  const h = humor(p)
  const [treme, setTreme] = useState(0)
  const ultimo = useRef(0)
  const chacoalhar = () => {
    const t = Date.now(); if (t - ultimo.current < 700) return; ultimo.current = t
    setTreme((x) => x + 1); navigator.vibrate?.([25, 40, 25, 40, 25]); onChacoalhar?.()
  }
  // balançar o celular também chacoalha (Android; iPhone exige permissão e fica só no toque)
  useEffect(() => {
    const f = (e) => { const a = e.accelerationIncludingGravity; if (a && Math.hypot(a.x, a.y, a.z) > 28) chacoalhar() }
    addEventListener('devicemotion', f)
    return () => removeEventListener('devicemotion', f)
  })

  return (
    <button type="button" id="porco-alvo" className={'porcoimg ' + h + (treme ? ' treme' + (treme % 2) : '')} onClick={chacoalhar}
      aria-label={rotulo + '. Toque para chacoalhar.'} style={{ '--sup': SUP[h] + '%' }}>
      <span className="pv-sombra" aria-hidden="true" />
      <img key={h} className="pv-arte" src={SRC(h)} alt="" draggable={false} />
      {(entrou || saiu) && <i key={'m' + n} className={'pv-moeda ' + (entrou ? 'cai' : 'sobe')} aria-hidden="true">R$</i>}
      {entrou && <span key={'r' + n} className="pv-respingo" aria-hidden="true">{[-26, -14, -5, 5, 14, 26].map((dx, i) => <i key={i} style={{ '--dx': dx + 'px', '--dy': (-16 - (i % 3) * 9) + 'px' }} />)}<b /></span>}
    </button>
  )
}
