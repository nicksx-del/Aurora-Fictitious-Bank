import { useEffect, useState } from 'react'

let mostrado = 0 // último valor exibido: só mudanças animam, não cada visita à tela

export default function useCount(alvo) {
  const [v, setV] = useState(mostrado)
  useEffect(() => {
    if (mostrado === alvo) { setV(alvo); return }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { mostrado = alvo; setV(alvo); return }
    const de = mostrado, t0 = performance.now()
    let id
    const passo = (t) => {
      const k = Math.min(1, (t - t0) / 800)
      mostrado = Math.round(de + (alvo - de) * (1 - Math.pow(1 - k, 3)))
      setV(mostrado)
      if (k < 1) id = requestAnimationFrame(passo)
    }
    id = requestAnimationFrame(passo)
    return () => cancelAnimationFrame(id)
  }, [alvo])
  return v
}
