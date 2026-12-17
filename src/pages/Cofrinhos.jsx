import { useRef, useState } from 'react'
import { useBank } from '../store.jsx'
import { createCofrinho, moveCofrinho } from '../api.js'
import { brl, centsFrom } from '../format.js'
import Icon from '../icons.jsx'
import Lume from '../components/Lume.jsx'
import Porquinho from '../components/Porquinho.jsx'

const Moeda = ({ cx, cy }) => <circle cx={cx} cy={cy} r="9" fill="#F7C95C" stroke="#C99331" strokeWidth="2" />

const QUIPS_IN = ['Gostoso, esse barulhinho.', 'Mais uma pra conta.', 'O porquinho agradece.', 'Assim que se faz.']
const QUIPS_OUT = ['Ele vai sentir falta.', 'Tudo bem, às vezes precisa.', 'Emprestado, tá?', 'Volta logo, viu?']

// cada valor vira uma moeda de um metal: bronze, prata e ouro
const TIER = { 1000: 'bronze', 5000: 'prata', 10000: 'ouro' }

export default function Cofrinhos() {
  const { data, run } = useBank()
  const metas = data.cofrinhos
  const [tela, setTela] = useState('lista')
  const [sel, setSel] = useState(0)
  const [n, setN] = useState(0)          // conta os movimentos: reinicia as animações
  const [ultimo, setUltimo] = useState(0)
  const [erro, setErro] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const [nome, setNome] = useState('')
  const [alvo, setAlvo] = useState(0)
  const [fala, setFala] = useState('')
  const [arrasto, setArrasto] = useState(null) // { v, x, y, sobre }
  const ini = useRef(null)

  const m = metas[Math.min(sel, metas.length - 1)]
  const p = Math.min(1, m.guardado / m.alvo)
  const falta = Math.max(0, m.alvo - m.guardado)
  const par = n % 2 ? '1' : '2'
  const entrou = ultimo > 0, saiu = ultimo < 0, anima = n > 0
  const meses = m.mes ? Math.ceil(falta / m.mes) : 0
  const quando = new Date(new Date().getFullYear(), new Date().getMonth() + meses, 1).toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' }).replace('.', '')
  const total = metas.reduce((a, x) => a + x.guardado, 0)

  const mover = async (delta) => {
    setErro(''); setOcupado(true)
    try { await run(() => moveCofrinho(m.id, delta)); setN((x) => x + 1); setUltimo(delta); setFala('') } catch (e) { setErro(e.message) }
    setOcupado(false)
  }
  const criar = async () => {
    setErro(''); setOcupado(true)
    try { await run(() => createCofrinho({ nome, alvo })); setSel(metas.length); setN(0); setUltimo(0); setTela('lista') } catch (e) { setErro(e.message) }
    setOcupado(false)
  }
  const invalido = !nome.trim() || alvo <= 0

  return (
    <main className="page has-tabs cofrinhos-bg" style={{ gap: 14 }}>
      <div className="row gap12">
        <h1 className="title">Cofrinhos</h1>
        <button type="button" className="circle violet" style={{ marginLeft: 'auto' }} aria-label="Criar cofrinho" onClick={() => { setNome(''); setAlvo(0); setErro(''); setTela('novo') }}><Icon n="mais" sw={2.4} /></button>
      </div>

      {tela === 'lista' && (
        <div className="cols eq grow">
         <div className="stack" style={{ gap: 14 }}>
          <div className="totcofre">
            <span className="muted" style={{ fontSize: 13 }}>Total guardado</span>
            <span className="num tv">{brl(total)}</span>
            <span className="rende">↗ rende 1% ao mês</span>
          </div>
          <div role="tablist" aria-label="Cofrinhos" className="metas scrollx">
            {metas.map((x, i) => {
              const px = Math.min(1, x.guardado / x.alvo)
              return (
                <button key={x.id} type="button" role="tab" className="metac" aria-selected={i === sel} style={{ '--i': i }} onClick={() => { setSel(i); setN(0); setUltimo(0); setErro(''); navigator.vibrate?.(6) }}>
                  <svg viewBox="0 0 36 36" className="anel" aria-hidden="true"><circle cx="18" cy="18" r="15" /><circle cx="18" cy="18" r="15" className="v" style={{ strokeDasharray: `${px * 94.2} 94.2` }} /></svg>
                  <span className="stack" style={{ gap: 2, minWidth: 0 }}><b>{x.nome}</b><span className="muted num">{Math.round(px * 100)}% · {brl(x.alvo).replace(',00', '')}</span></span>
                </button>
              )
            })}
          </div>

          <div className="porcoWrap">
            <div className="toast" style={{ color: saiu ? 'var(--red)' : 'var(--goldtext)', ...(anima ? { animation: `toast${par} 1.2s .5s ease-out both` } : {}) }} key={'t' + n}>{(ultimo > 0 ? '+ ' : '− ') + brl(Math.abs(ultimo))}</div>
            <Porquinho p={p} n={n} entrou={anima && entrou} saiu={anima && saiu} rotulo={`Cofrinho ${m.nome}, ${Math.round(p * 100)}% cheio`}
              onChacoalhar={() => setFala(m.guardado ? `Tlin tlin! Tem ${brl(m.guardado)} aqui dentro.` : 'Vazio... nem um tlin.')} />
          </div>

          <p className="quip" key={'q' + n + fala} role="status">{fala || (anima ? (entrou ? QUIPS_IN : QUIPS_OUT)[(n - 1) % 4] : 'Arraste uma moeda até o porquinho')}</p>

          <div className="stack gap10">
            <div className="row" style={{ justifyContent: 'space-between', alignItems: 'baseline' }}>
              <span className="num" style={{ fontFamily: 'var(--title)', fontSize: 32, fontWeight: 700 }}>{brl(m.guardado)}</span>
              <span className="pgpct">{Math.round(p * 100)}%</span>
            </div>
            <div className="pgbar"><i key={m.id} style={{ width: Math.round(p * 100) + '%' }} />{[0.25, 0.5, 0.75].map((x) => <b key={x} className={p >= x ? 'ok' : ''} style={{ left: x * 100 + '%' }} />)}</div>
            <div className="trio">
              <span><em>Meta</em><b className="num">{brl(m.alvo)}</b></span>
              <span><em>Falta</em><b className="num">{brl(falta)}</b></span>
              <span><em>Previsão</em><b>{falta === 0 ? 'Concluída' : meses ? quando : '—'}</b></span>
            </div>
            {falta === 0 && <div className="row gap10"><Lume mood="festa" size={88} /><span style={{ fontSize: 14 }}>Meta batida! Pode comemorar, o porquinho já está.</span></div>}
            {falta > 0 && meses > 0 && <span className="muted" style={{ fontSize: 13 }}>Guardando {brl(m.mes)} por mês.</span>}
            <span className="hint err" role="alert">{erro}</span>
          </div>

         </div>
         <div className="stack grow" style={{ gap: 14 }}>
          <span className="muted" style={{ fontSize: 13, fontWeight: 600 }}>Guardar agora · toque ou arraste até o porquinho</span>
          <div className="pgacoes">
            {[1000, 5000, 10000].map((v) => (
              <button key={v} type="button" className={"moeda " + TIER[v]} disabled={ocupado} aria-label={`Guardar ${brl(v)}`}
                onPointerDown={(e) => { e.preventDefault(); ini.current = { v, x: e.clientX, y: e.clientY, moveu: false }; try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* noop */ } }}
                onPointerMove={(e) => {
                  const c = ini.current; if (!c) return
                  if (!c.moveu && Math.hypot(e.clientX - c.x, e.clientY - c.y) > 8) c.moveu = true
                  if (c.moveu) {
                    const r = document.getElementById('porco-alvo')?.getBoundingClientRect()
                    const sobre = !!r && e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom
                    if (sobre && !arrasto?.sobre) navigator.vibrate?.(8)
                    setArrasto({ v, x: e.clientX, y: e.clientY, sobre })
                  }
                }}
                onPointerUp={() => {
                  const c = ini.current; ini.current = null
                  if (!c) return
                  if (!c.moveu) { mover(c.v); navigator.vibrate?.(10) } else if (arrasto?.sobre) mover(c.v)
                  setArrasto(null)
                }}
                onClick={(e) => { if (e.detail === 0) mover(v) }} // só teclado e leitor de tela; toque e mouse passam pelo onPointerUp
                onPointerCancel={() => { ini.current = null; setArrasto(null) }}>
                <span className="coin"><i>R$</i><b>{v / 100}</b></span>
              </button>
            ))}
          </div>
          {arrasto && <div className={'moeda-voa ' + TIER[arrasto.v] + (arrasto.sobre ? ' sobre' : '')} style={{ left: arrasto.x, top: arrasto.y }} aria-hidden="true"><span className="coin"><i>R$</i><b>{arrasto.v / 100}</b></span></div>}
          <button type="button" className="pgret" disabled={ocupado || m.guardado < 5000} onClick={() => mover(-5000)}>Retirar R$ 50</button>
         </div>
        </div>
      )}

      {tela === 'novo' && (
        <div className="stack grow gap18">
          <h2 className="title" style={{ fontSize: 20 }}>Novo cofrinho</h2>
          <label className="field">Para que você está guardando?
            <input className="input" maxLength={24} placeholder="Ex.: Notebook novo" value={nome} onChange={(e) => setNome(e.target.value)} />
          </label>
          <label className="field">Meta
            <input className="input mid" inputMode="numeric" value={brl(alvo)} onChange={(e) => setAlvo(centsFrom(e.target.value, 999999900))} />
            <span className="hint">Digite só os números. A meta precisa ser maior que zero.</span>
          </label>
          <span className="hint err" role="alert">{erro}</span>
          <div className="push stack gap8">
            <button type="button" className="btn" disabled={invalido || ocupado} onClick={criar}>Criar cofrinho</button>
            <button type="button" className="link" onClick={() => setTela('lista')}>Cancelar</button>
          </div>
        </div>
      )}
    </main>
  )
}
