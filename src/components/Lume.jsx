import { useMemo } from 'react'

// Mascote do Aurora: a capivara. Uma imagem por pose (public/capi), animada por CSS.
// mood: smug | dinheiro | compras | analista | rei | ideia | aprovado | sacolas | confusa | investindo | susto | festa | celular | monitor | empurrando | detetive | chave | cafe | dormindo | olhos | congelada
export default function Lume({ mood = 'smug', size = 96, className = '' }) {
  return <img className={`lume lume-${mood} ${className}`} src={`${import.meta.env.BASE_URL}capi/${mood}.webp`} width={size} height={size} alt="" draggable={false} />
}

const CORES = ['#6D5BE8', '#2BB3A3', '#F2C94C', '#C4B5FD', '#F472B6']
export function Confetti({ n = 28 }) {
  const itens = useMemo(() => Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2 + (i % 3) * 0.3, d = 70 + ((i * 37) % 70)
    return { '--dx': Math.cos(a) * d + 'px', '--dy': Math.sin(a) * d * 0.8 - 30 + 'px', '--r': ((i * 53) % 360) + 'deg', background: CORES[i % CORES.length], animationDelay: (i % 5) * 0.03 + 's', borderRadius: i % 2 ? '50%' : '2px' }
  }), [n])
  return <span className="confete" aria-hidden="true">{itens.map((s, i) => <i key={i} style={s} />)}</span>
}

const ESTRELAS = [[8, 12, 14, 0], [24, 30, 9, 1.1], [42, 8, 11, 2.2], [63, 22, 16, .6], [82, 10, 10, 1.7], [92, 36, 13, 2.6], [14, 52, 10, 2], [70, 48, 8, 0.3], [52, 62, 12, 1.4], [30, 78, 9, 2.8], [88, 70, 14, 1], [10, 90, 12, 1.9]]
export function Estrelas() {
  return <span className="estrelas" aria-hidden="true">{ESTRELAS.map(([x, y, s, d], i) => <i key={i} style={{ left: x + '%', top: y + '%', width: s, height: s, animationDelay: d + 's' }} />)}</span>
}
