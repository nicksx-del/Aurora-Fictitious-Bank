import { useEffect, useState } from 'react'
import Lume from './Lume.jsx'

const ALVO = 480 // largura (px) a partir da qual o layout já é de celular
const KEY = 'aurora.pc-ok'
const ehPC = () => matchMedia('(pointer: fine)').matches && innerWidth > ALVO
const aceitou = () => { try { return sessionStorage.getItem(KEY) === '1' } catch { return false } }

export default function AvisoPC({ children }) {
  const [largura, setLargura] = useState(innerWidth)
  const [ok, setOk] = useState(() => aceitou() || !ehPC())
  const [tutorial, setTutorial] = useState(false)
  const [pronto, setPronto] = useState(false)

  useEffect(() => {
    if (ok) return
    const f = () => setLargura(innerWidth)
    addEventListener('resize', f)
    return () => removeEventListener('resize', f)
  }, [ok])

  // chegou no tamanho de celular arrastando a janela: libera sozinho
  useEffect(() => {
    if (ok || largura > ALVO) return
    if (!tutorial) return setOk(true)
    setPronto(true) // comemora um instante antes de abrir
    const t = setTimeout(() => setOk(true), 1600)
    return () => clearTimeout(t)
  }, [largura, ok, tutorial])

  if (ok) return children
  const usar = () => { try { sessionStorage.setItem(KEY, '1') } catch { /* sem storage */ } setOk(true) }
  const pct = Math.min(1, Math.max(0, (1400 - largura) / (1400 - ALVO)))

  return (
    <main className="avisopc" role="dialog" aria-modal="true" aria-labelledby="avisopc-t">
      <div className="avisopc-card">
        <Lume key={pronto ? 'p' : tutorial ? 't' : 'a'} mood={pronto ? 'celular' : tutorial ? 'empurrando' : 'monitor'} size={150} className="avisopc-capi" />
        {pronto ? (
          <>
            <h1 id="avisopc-t">Agora sim!</h1>
            <p>Tamanho de celular. Abrindo o Aurora…</p>
          </>
        ) : !tutorial ? (
          <>
            <h1 id="avisopc-t">Opa, isso é um computador?</h1>
            <p>O Aurora foi feito para celular. No computador ele funciona, mas algumas telas podem ficar meio desconfiguradas. Quer usar mesmo assim?</p>
            <button type="button" className="btn" onClick={() => setTutorial(true)}>Me ensina a deixar com tamanho de celular</button>
            <button type="button" className="link" onClick={usar}>Usar no computador mesmo assim</button>
          </>
        ) : (
          <>
            <h1 id="avisopc-t">Deixa a janela fininha</h1>
            <ol className="avisopc-passos">
              <li><b>Tire a janela da tela cheia.</b> Clique no botão do meio, no canto de cima da janela (o quadradinho).</li>
              <li><b>Segure a borda direita da janela</b> e arraste para a esquerda até a barra abaixo ficar verde.</li>
              <li>Quando chegar lá, o app abre sozinho.</li>
            </ol>
            <div className="avisopc-barra" aria-hidden="true"><span style={{ width: `${pct * 100}%` }} /></div>
            <p className="avisopc-medida" aria-live="polite">Agora: <b>{largura}px</b> · Meta: {ALVO}px</p>
            <details>
              <summary>Prefere outro jeito?</summary>
              <p>No Chrome ou no Edge, aperte <kbd>F12</kbd> e depois <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>M</kbd>. Assim o navegador mostra o site como se fosse um celular.</p>
            </details>
            <button type="button" className="link" onClick={() => setTutorial(false)}>Voltar</button>
          </>
        )}
      </div>
    </main>
  )
}
