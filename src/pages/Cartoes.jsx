import { useRef, useState } from 'react'
import { useBank } from '../store.jsx'
import { createCard, setCardBlocked } from '../api.js'
import { brl } from '../format.js'
import { LOGO } from '../asset.js'
import Icon from '../icons.jsx'
import Lume from '../components/Lume.jsx'
import { PainelGelo, Funcoes, gelo } from '../components/Congelado.jsx'
import { Fatura, Cashback, Compras } from '../components/CartoesExtras.jsx'

const PASSO = 18 // quanto cada cartão de trás aparece acima do da frente
const numero = (c) => '5321 0000 4821 ' + c.final // fictício: o back-end real nunca deve mandar o número inteiro sem pedido
const MOTIVOS = [
  ['temp', 'Bloqueio temporário', 'Pausa o cartão. Dá para desbloquear depois.'],
  ['perda', 'Perdi o cartão', 'Cancela este cartão e emite outro.'],
  ['roubo', 'Roubo ou suspeita de fraude', 'Cancela na hora e emite outro.'],
]
const ESTILOS = [['capi', 'Capivara'], ['aurora', 'Aurora'], ['black', 'Black'], ['prisma', 'Prisma']]
export const ARTE = import.meta.env.BASE_URL + 'capi/cartao.webp'

const Chip = () => (
  <svg width="40" height="30" viewBox="0 0 46 34" aria-hidden="true"><rect width="46" height="34" rx="6" fill="#D4D5DB" /><path d="M0 12h14M0 22h14M32 12h14M32 22h14M14 0v34M32 0v34M14 17h18" stroke="#8E8F98" strokeWidth="1.5" fill="none" /></svg>
)
const Logo = ({ w = 96 }) => <img className="lg" src={LOGO} alt="" style={{ width: w }} />
const Nfc = () => <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M8 7a7 7 0 0 1 0 10M12 4a11 11 0 0 1 0 16M4 10a3 3 0 0 1 0 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>

// um pingente de gelo: corpo translúcido, brilho na lateral e, no maior, uma gota que pinga
function Pingente({ w, h, gota, style }) {
  return (
    <span className="pingente" style={style}>
      <svg width={w} height={h} viewBox="0 0 20 50" preserveAspectRatio="none">
        <path d="M0 0 H20 C20 6 17 12 15.5 20 C14 29 12.6 40 11.6 46 C11.2 49 8.8 49 8.4 46 C7.4 40 6 29 4.5 20 C3 12 0 6 0 0Z" fill="url(#gelo-c)" />
        <path d="M4.5 2 C6 12 7.6 24 8.8 36" stroke="#fff" strokeOpacity=".9" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      </svg>
      {gota && <i className="gota" />}
    </span>
  )
}

function Cartao({ c, style, className = '', ...p }) {
  return (
    <div className={`cf wcard st-${c.estilo}${c.bloq ? ' blocked' : ''} ${className}`} style={style} {...p}>
      <i className="glow" />
      {c.estilo === 'capi' && <i className="curvas"><img className="capi-arte" src={ARTE} alt="" draggable={false} /></i>}
      <div className="row" style={{ justifyContent: 'space-between' }}><img className="lg" src={LOGO} alt="" /><b className="tier">{c.nome}</b></div>
      <div className="row gap8"><Chip /><Nfc /></div>
      <span className="num pan">•••• {c.final}</span>
      <i className="gelo" aria-hidden="true" />
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true"><defs><linearGradient id="gelo-c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFFFFF" stopOpacity=".95" /><stop offset=".45" stopColor="#CDEBFB" stopOpacity=".85" /><stop offset="1" stopColor="#7FC4EC" stopOpacity=".5" /></linearGradient></defs></svg>
      <span className="pingentes" aria-hidden="true">
        <i className="beiral" style={{ left: 'calc(9% - 4px)', width: 46 }} /><i className="beiral" style={{ right: 'calc(13% - 6px)', width: 31 }} />
        <Pingente style={{ left: '9%', '--d': '0s' }} w={24} h={44} gota />
        <Pingente style={{ left: 'calc(9% + 22px)', '--d': '.12s' }} w={15} h={22} />
        <Pingente style={{ right: '13%', '--d': '.24s' }} w={19} h={31} />
      </span>
      <span className="trava" aria-hidden="true"><Icon n="cadeado" size={30} sw={2.2} /></span>
    </div>
  )
}

export default function Cartoes() {
  const { data, run } = useBank()
  const cartoes = data.cartoes
  const [tela, setTela] = useState('pilha') // pilha | ver | novo | bloq | feito
  const [ordem, setOrdem] = useState(() => cartoes.map((_, i) => i))
  const [dy, setDy] = useState(0)
  const [saindo, setSaindo] = useState(0) // 1 desce, -1 sobe
  const [copiado, setCopiado] = useState('')
  const [motivo, setMotivo] = useState('temp')
  const [form, setForm] = useState({ apelido: '', tipo: 'Virtual', estilo: 'capi' })
  const [erro, setErro] = useState('')
  const [aba, setAba] = useState('dados') // abas do detalhe: dados | seguranca
  const [ocupado, setOcupado] = useState(false)
  const y0 = useRef(null), moveu = useRef(false)

  // mantém a ordem válida se um cartão novo entrou
  const ord = [...ordem.filter((i) => i < cartoes.length), ...cartoes.map((_, i) => i).filter((i) => !ordem.includes(i))]
  const c = cartoes[ord[0]]
  const n = ord.length

  const tentar = async (fn) => {
    setErro(''); setOcupado(true)
    try { await fn(); return true } catch (e) { setErro(e.message); return false } finally { setOcupado(false) }
  }

  // arrastar o da frente: para baixo ele vai para o fim; para cima, o último volta para a frente
  const down = (e) => { if (tela !== 'pilha' || saindo) return; y0.current = e.clientY; moveu.current = false }
  // no mouse a luz segue o ponteiro; no celular, a inclinação do aparelho (Inicio.jsx)
  const luz = (e, x, y) => { e.currentTarget.style.setProperty('--gx', x); e.currentTarget.style.setProperty('--gy', y) }
  const move = (e) => {
    if (y0.current == null) {
      if (e.pointerType === 'mouse') { const r = e.currentTarget.getBoundingClientRect(); luz(e, ((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1) }
      return
    }
    const d = e.clientY - y0.current
    if (Math.abs(d) > 6 && !moveu.current) { moveu.current = true; try { e.currentTarget.setPointerCapture(e.pointerId) } catch { /* noop */ } }
    if (moveu.current) setDy(d)
  }
  const up = () => {
    if (y0.current == null) return
    y0.current = null
    if (n > 1 && Math.abs(dy) > 70) {
      const dir = dy > 0 ? 1 : -1
      navigator.vibrate?.(10); setSaindo(dir); setDy(0)
      setTimeout(() => { setOrdem(dir > 0 ? [...ord.slice(1), ord[0]] : [ord[n - 1], ...ord.slice(0, -1)]); setSaindo(0) }, 260)
    } else setDy(0)
    if (!moveu.current) { setCopiado(''); setAba(c?.bloq ? 'seguranca' : 'dados'); setTela('ver') }
  }

  const copiar = async (txt, qual) => {
    try { await navigator.clipboard.writeText(txt.replace(/\s/g, '')); setCopiado(qual); navigator.vibrate?.(8); setTimeout(() => setCopiado(''), 1600) } catch { setErro('Não deu para copiar aqui.') }
  }
  const congelar = () => tentar(async () => {
    gelo.set(c.id, c.bloq ? { desde: null, auto: null } : { desde: Date.now(), auto: null })
    await run(() => setCardBlocked(c.id, !c.bloq, 'temp'))
  })
  const criar = () => tentar(async () => {
    await run(() => createCard(form))
    setOrdem([cartoes.length, ...ord]); setTela('pilha')
  })
  const confirmarBloq = async () => { if (await tentar(() => run(() => setCardBlocked(c.id, true, motivo)))) setTela('feito') }

  const finalTxt = c ? `Cartão ${c.nome} final ${c.final}` : ''

  return (
    <main className="page has-tabs">
      <h1 className="title">Cartões</h1>
      <div className="cols cartoes">
      <div className="stack grow" style={{ gap: 20 }}>

      {(tela === 'pilha' || tela === 'ver') && c && (
        <div className={'wallet w-' + tela} style={{ '--n': n, '--passo': PASSO + 'px' }}>
          <div className="pilha" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={(e) => ['--gx', '--gy'].forEach((v) => e.currentTarget.style.removeProperty(v))}
            role="button" tabIndex={0} aria-label={`${finalTxt}. Toque para ver os dados. Arraste para baixo para trocar de cartão.`}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setTela(tela === 'ver' ? 'pilha' : 'ver') } if (e.key === 'ArrowDown' && n > 1) setOrdem([...ord.slice(1), ord[0]]) }}>
            {ord.map((ci, k) => {
              const frente = k === 0
              const t = frente
                ? (saindo ? `translateY(${saindo > 0 ? 240 : -60}px) scale(${saindo > 0 ? 0.9 : 1})` : tela === 'ver' ? 'none' : `translateY(${dy}px) rotate(${dy * 0.02}deg)`)
                : tela === 'ver' ? 'translateY(-24px) scale(.9)' : `translateY(calc(var(--passo) * ${-k} + ${saindo > 0 && k === 1 ? PASSO : 0}px)) scale(${1 - k * 0.05 + (saindo > 0 && k === 1 ? 0.05 : 0)})`
              return (
                <Cartao key={cartoes[ci].id} c={cartoes[ci]} className={frente ? 'frente' : ''}
                  style={{ zIndex: n - k, transform: t, opacity: (frente && saindo > 0) || (!frente && tela === 'ver') ? 0 : 1, transition: dy && frente ? 'none' : undefined }} />
              )
            })}
          </div>

          {tela === 'pilha' && <p className="muted dicaw">{c.bloq && !c.cancelado ? '❄ Congelado · toque para ver detalhes' : n > 1 ? 'Toque para ver os dados · arraste para baixo para trocar' : 'Toque para ver os dados'}</p>}

          {tela === 'ver' && (
            <div className="revela">
              {!c.cancelado && (
                <div className="cx-abas" role="tablist" aria-label="Detalhes do cartão">
                  {[['dados', 'Dados'], ['seguranca', c.bloq ? '❄ Segurança' : 'Segurança']].map(([id, t]) => (
                    <button key={id} type="button" role="tab" aria-selected={aba === id} className={aba === id ? 'on' : ''} onClick={() => setAba(id)}>{t}</button>
                  ))}
                </div>
              )}
              {(aba === 'dados' || c.cancelado) && <div className="entra stack" style={{ gap: 10 }}>
              {c.cancelado ? <p className="muted" style={{ margin: 0, textAlign: 'center' }}>Este cartão foi cancelado. Os dados não podem mais ser usados.</p> : <>
              <div className="linhad">
                <span className="stack" style={{ gap: 2 }}><em>Número</em><b className="num">{numero(c)}</b></span>
                <button type="button" className="copiar" onClick={() => copiar(numero(c), 'num')}>{copiado === 'num' ? 'Copiado ✓' : 'Copiar'}</button>
              </div>
              <div className="row gap10">
                <div className="linhad grow"><span className="stack" style={{ gap: 2 }}><em>Validade</em><b className="num">{c.val}</b></span></div>
                <div className="linhad grow">
                  <span className="stack" style={{ gap: 2 }}><em>CVV</em><b className="num">{c.cvv}</b></span>
                  <button type="button" className="copiar" onClick={() => copiar(c.cvv, 'cvv')}>{copiado === 'cvv' ? '✓' : 'Copiar'}</button>
                </div>
              </div>
              </>}
              </div>}
              {aba === 'seguranca' && !c.cancelado && <div className="entra stack" style={{ gap: 12 }}>
              <span className="hint err" role="alert">{erro}</span>
              {c.bloq && !c.cancelado && <PainelGelo key={c.id} c={c} onDescongelar={congelar} />}
              {!c.cancelado && <Funcoes c={c} />}
              <button type="button" className={'btn congela' + (c.bloq ? ' on' : '')} disabled={ocupado || c.cancelado} onClick={congelar}>
                <Icon n="cadeado" size={18} sw={2.2} />{c.cancelado ? 'Cartão cancelado' : c.bloq ? 'Descongelar cartão' : 'Congelar cartão'}
              </button>
              </div>}
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <button type="button" className="link" onClick={() => setTela('pilha')}>Fechar</button>
                {!c.cancelado && <button type="button" className="link" style={{ color: 'var(--red, #E5484D)' }} onClick={() => { setMotivo('perda'); setErro(''); setTela('bloq') }}>Perdi ou foi roubado</button>}
              </div>
            </div>
          )}

          {tela === 'pilha' && (
            <button type="button" className="novo-c" onClick={() => { setForm({ apelido: '', tipo: 'Virtual', estilo: 'capi' }); setErro(''); setTela('novo') }}>
              <Icon n="mais" size={20} sw={2.2} />Novo cartão
            </button>
          )}
        </div>
      )}

      {tela === 'novo' && (
        <div className="entra stack grow gap18">
          <div style={{ position: 'relative', aspectRatio: '1.586', maxWidth: 380, width: '100%', margin: '0 auto' }}><Cartao c={{ estilo: form.estilo, nome: (form.apelido.trim() || form.tipo).toUpperCase().slice(0, 14), final: '0000' }} /></div>
          <label className="field">Apelido do cartão
            <input className="input" style={{ height: 52 }} maxLength={20} placeholder="Ex.: Compras online" value={form.apelido} onChange={(e) => setForm({ ...form, apelido: e.target.value })} />
          </label>
          <fieldset>
            <legend>Tipo</legend>
            <div className="tipos">
              {['Virtual', 'Físico'].map((t) => (
                <label key={t} className={form.tipo === t ? 'on' : ''}><input type="radio" name="tipo" checked={form.tipo === t} onChange={() => setForm({ ...form, tipo: t })} />{t}</label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend>Estilo</legend>
            <div className="estilos">
              {ESTILOS.map(([id, l]) => <button key={id} type="button" className={'st-' + id} aria-label={'Estilo ' + l} aria-pressed={form.estilo === id} onClick={() => setForm({ ...form, estilo: id })} />)}
            </div>
          </fieldset>
          <span className="hint err" role="alert">{erro}</span>
          <div className="push stack gap8">
            <button type="button" className="btn" disabled={ocupado} onClick={criar}>Criar cartão</button>
            <button type="button" className="link" onClick={() => setTela('pilha')}>Cancelar</button>
          </div>
        </div>
      )}

      {tela === 'bloq' && c && (
        <div className="entra stack grow gap16">
          <div className="row gap12" style={{ gap: 14 }}>
            <Lume mood="detetive" size={72} />
            <div className="stack" style={{ gap: 2 }}><h2 className="title sm">Bloquear cartão?</h2><span className="muted" style={{ fontSize: 14 }}>{finalTxt}</span></div>
          </div>
          <fieldset className="stack gap10">
            <legend style={{ fontWeight: 600, marginBottom: 10 }}>Por que você quer bloquear?</legend>
            {MOTIVOS.filter(([id]) => id !== 'temp').map(([id, t, desc]) => (
              <label key={id} className={'rad' + (motivo === id ? ' on' : '')}>
                <input type="radio" name="motivo" checked={motivo === id} onChange={() => setMotivo(id)} />
                <span className="stack" style={{ gap: 2 }}><span style={{ fontSize: 15, fontWeight: 600 }}>{t}</span><span className="muted">{desc}</span></span>
              </label>
            ))}
          </fieldset>
          <ul className="aviso">
            <li>Compras, saques e pagamentos por aproximação serão recusados.</li>
            <li>Débitos automáticos neste cartão podem falhar.</li>
            <li>Seu saldo e seus cofrinhos não são afetados.</li>
          </ul>
          <span className="hint err" role="alert">{erro}</span>
          <div className="push stack gap10">
            <button type="button" className="btn danger" disabled={ocupado} onClick={confirmarBloq}>Bloquear cartão</button>
            <button type="button" className="link" style={{ height: 48 }} onClick={() => setTela('ver')}>Cancelar</button>
          </div>
        </div>
      )}

      {tela === 'feito' && c && (
        <div className="entra stack grow" style={{ alignItems: 'center', gap: 14, textAlign: 'center', paddingTop: 48 }}>
          <span className="lockic" style={{ width: 80, height: 80, borderRadius: 40 }}><Icon n="cadeado" size={38} sw={2} /></span>
          <h2 style={{ fontFamily: 'var(--title)', fontSize: 24, fontWeight: 700 }}>Cartão bloqueado</h2>
          <span className="muted" style={{ fontSize: 14 }}>{finalTxt}</span>
          <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5, color: 'var(--text2)', maxWidth: 300 }}>
            {motivo === 'temp' ? 'Compras e saques estão pausados. Você pode desbloquear quando quiser.' : 'Este cartão foi cancelado de forma definitiva. Um novo cartão seria enviado (fictício).'}
          </p>
          <button type="button" className="btn push" onClick={() => setTela('ver')}>Voltar ao cartão</button>
        </div>
      )}

      </div>
      {tela === 'pilha' && (
        <div className="stack entra" style={{ gap: 16 }}>
          <Fatura />
          <Cashback tx={data.tx} />
          <Compras tx={data.tx} />
        </div>
      )}
      </div>
    </main>
  )
}
