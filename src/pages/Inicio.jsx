import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useBank } from '../store.jsx'
import { brl, signed, diaLabel, monthKeyOf } from '../format.js'
import { LOGO } from '../asset.js'
import Icon from '../icons.jsx'
import ThemeToggle from '../components/ThemeToggle.jsx'
import Lume from '../components/Lume.jsx'
import useCount from '../useCount.js'
import { Saudacao, Stories, useStories, SaldoGrafico, Atalhos, ProximasContas, CofrinhosDestaque } from '../components/InicioExtras.jsx'

const DICAS = [
  'Separar um pouco logo que o salário cai funciona melhor que guardar o que sobra no fim do mês.',
  'Revise as assinaturas no extrato: as pequenas somam rápido.',
  'Cofrinho com data de meta tende a ser cumprido mais vezes que um sem prazo.',
  'Antes de uma compra grande, espere 24 horas. Se ainda fizer sentido, compre.',
  'Bloqueie o cartão pelo app se não estiver usando. Desbloquear leva um toque.',
]
const hoje = new Date().toDateString()
const dicaFechada = () => { try { return localStorage.getItem('aurora.dica') === hoje } catch { return false } }

function Dica() {
  const [fechada, setFechada] = useState(dicaFechada)
  if (fechada) return null
  const fechar = () => { try { localStorage.setItem('aurora.dica', hoje) } catch { /* sem storage */ } setFechada(true) }
  return (
    <aside className="dica" aria-label="Dica do dia">
      <Lume mood="ideia" size={64} />
      <div className="stack" style={{ gap: 2 }}><b>Dica do dia</b><span>{DICAS[new Date().getDate() % DICAS.length]}</span></div>
      <button type="button" className="x" onClick={fechar} aria-label="Fechar dica"><Icon n="x" size={16} /></button>
    </aside>
  )
}

// convite para instalar como app (só aparece quando o navegador permite e o app ainda não foi instalado)
function Instalar() {
  const [ev, setEv] = useState(() => window.__instalar || null)
  const [fechado, setFechado] = useState(() => { try { return localStorage.getItem('aurora.instalar') === 'nao' } catch { return false } })
  useEffect(() => {
    const f = () => setEv(window.__instalar)
    const ok = () => { window.__instalar = null; setEv(null) }
    addEventListener('aurora-instalar', f); addEventListener('appinstalled', ok)
    return () => { removeEventListener('aurora-instalar', f); removeEventListener('appinstalled', ok) }
  }, [])
  if (!ev || fechado) return null
  const instalar = async () => { ev.prompt(); await ev.userChoice.catch(() => {}); window.__instalar = null; setEv(null) }
  const fechar = () => { try { localStorage.setItem('aurora.instalar', 'nao') } catch { /* sem storage */ } setFechado(true) }
  return (
    <aside className="dica instalar" aria-label="Instalar o app">
      <Lume mood="celular" size={64} />
      <div className="stack" style={{ gap: 2 }}><b>Leve o Aurora no bolso</b><span>Instale como app: abre em tela cheia e funciona sem internet.</span></div>
      <button type="button" className="inst-btn" onClick={instalar}>Instalar</button>
      <button type="button" className="x" onClick={fechar} aria-label="Agora não"><Icon n="x" size={16} /></button>
    </aside>
  )
}

// celular: o reflexo acompanha a inclinação do aparelho
if (typeof window !== 'undefined' && 'DeviceOrientationEvent' in window) {
  addEventListener('deviceorientation', (e) => {
    if (e.gamma == null) return
    const r = document.documentElement.style
    r.setProperty('--gx', `${Math.max(-1, Math.min(1, e.gamma / 30))}`)
    r.setProperty('--gy', `${Math.max(-1, Math.min(1, (e.beta - 45) / 30))}`)
  })
}

// leve inclinação 3D seguindo o dedo/mouse
const inclina = (e) => {
  const r = e.currentTarget.getBoundingClientRect()
  const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5
  e.currentTarget.style.setProperty('--rx', `${-y * 10}deg`); e.currentTarget.style.setProperty('--ry', `${x * 14}deg`)
  e.currentTarget.style.setProperty('--mx', `${(x + 0.5) * 100}%`)
}

// "R$ 3.817,80" -> inteiro em destaque e centavos apagados, como nas referências
function Valor({ texto }) {
  const i = texto.lastIndexOf(',')
  return i < 0 ? texto : <>{texto.slice(0, i)}<small>{texto.slice(i)}</small></>
}

export default function Inicio() {
  const { data, ocultar, setOcultar, logout } = useBank()
  const { user, saldo, tx, cartoes, cofrinhos } = data
  const stories = useStories({ tx, cofrinhos })
  const mes = monthKeyOf(new Date())
  const doMes = tx.filter((x) => x.data.startsWith(mes) && x.icon !== 'cofre')
  const entradas = doMes.filter((x) => x.cents > 0).reduce((a, x) => a + x.cents, 0)
  const saidas = doMes.filter((x) => x.cents < 0).reduce((a, x) => a + x.cents, 0)
  const m = (v) => (ocultar ? 'R$ ••••' : v)
  const saldoAnim = useCount(saldo)

  // gastos do mês vs mês anterior (só saídas categorizadas)
  const prev = monthKeyOf(new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1))
  const gasto = (k) => -tx.filter((x) => x.cents < 0 && x.cat && x.data.startsWith(k)).reduce((a, x) => a + x.cents, 0)
  const g = gasto(mes), gp = gasto(prev)
  const dif = gp ? Math.round((1 - g / gp) * 100) : 0
  const mesLonge = new Date().toLocaleDateString('pt-BR', { month: 'long' })
  const prevLonge = new Date(new Date().getFullYear(), new Date().getMonth() - 1, 1).toLocaleDateString('pt-BR', { month: 'long' })
  const dica = !gp ? ['smug', 'Seu primeiro mês por aqui. Vou ficar de olho nos números.']
    : dif >= 5 ? ['rei', `Você gastou ${dif}% menos que em ${prevLonge}. Tá bonito, hein?`]
    : dif <= -5 ? ['compras', `Gastos ${-dif}% acima de ${prevLonge}. Respira: dá pra ajustar até o fim do mês.`]
    : ['analista', 'Gastos no ritmo do mês passado. Sem sustos por aqui.']

  return (
    <main className="page has-tabs">
      <header className="row gap12">
        <div className="grow"><Saudacao nome={user.nome} /></div>
        <span className="row gap8 mobonly">
          <ThemeToggle />
          <button type="button" className="circle glass" onClick={logout} aria-label="Sair da conta"><Icon n="sair" /></button>
        </span>
      </header>

      <Stories lista={stories} />

      <div className="cols">
        <div className="stack surge" style={{ gap: 22 }}>
          <section className="hero" aria-label="Saldo">
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <span className="muted" style={{ fontSize: 15 }}>Saldo total</span>
              <button type="button" className="eye" onClick={() => setOcultar(!ocultar)} aria-label={ocultar ? 'Mostrar valores' : 'Esconder valores'}><Icon n="olho" /></button>
            </div>
            <span className="v num"><Valor texto={m(brl(saldoAnim))} /></span>
            <div className="chips">
              <span className="chip"><em><i className="dot in" />Entradas</em><b className="num">{m(brl(entradas))}</b></span>
              <span className="chip"><em><i className="dot out" />Saídas</em><b className="num">{m(brl(-saidas))}</b></span>
            </div>
            <SaldoGrafico tx={tx} saldo={saldo} ocultar={ocultar} />
          </section>

          <Atalhos />
          <Instalar />
          <Dica />

          <section aria-labelledby="cards" className="stack gap10">
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <h2 id="cards" className="sec">Meus cartões</h2>
              <Link to="/cartoes" style={{ fontSize: 14, fontWeight: 600 }}>Ver todos</Link>
            </div>
            <div className="mcards">
              {cartoes.map((x) => (
                <Link key={x.id} to="/cartoes" className={'cf mcard st-' + x.estilo + (x.bloq ? ' blocked' : '')} onPointerMove={inclina} onPointerLeave={(e) => e.currentTarget.style.setProperty('--rx', '0deg') || e.currentTarget.style.setProperty('--ry', '0deg')} aria-label={`Cartão ${x.nome} final ${x.final}`}>
                  <i className="glow" />
                  {x.estilo === 'capi' && <><i className="curvas" /><img className="capi-arte" src={import.meta.env.BASE_URL + 'capi/cartao.webp'} alt="" draggable={false} /></>}
                  <span className="row" style={{ justifyContent: 'space-between' }}><img className="lg" src={LOGO} alt="" /><b className="tier">{x.nome}</b></span>
                  <span className="row gap8"><i className="emv" /><svg className="nfc" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M8 7a7 7 0 0 1 0 10M12 4a11 11 0 0 1 0 16M4 10a3 3 0 0 1 0 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg></span>
                  <span className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-end' }}>
                    <span className="num pan">•••• {x.final}</span>
                    {x.bloq && <span className="chipst">Bloqueado</span>}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </div>

        <div className="stack surge" style={{ gap: 20 }}>
          <Link to="/gastos" className="banner" aria-label={`Ver gastos de ${mesLonge}`}>
            <span className="stack grow" style={{ gap: 4 }}>
              <span className="big num">{gp > 0 ? `${Math.abs(dif)}% ${dif >= 0 ? '↓' : '↑'}` : m(brl(g))}</span>
              <span style={{ fontSize: 13, lineHeight: 1.4 }}>{dica[1]}</span>
            </span>
            <Lume mood={dica[0]} size={108} />
          </Link>

          <ProximasContas tx={tx} />
          <CofrinhosDestaque cofrinhos={cofrinhos} />

          <section aria-labelledby="recentes" className="sheet">
            <span className="grab" aria-hidden="true" />
            <div className="row" style={{ justifyContent: 'space-between', alignItems: 'baseline' }}>
              <h2 id="recentes" className="sec">Últimas transações</h2>
              <Link to="/extrato" style={{ fontSize: 14, fontWeight: 600 }}>Ver tudo</Link>
            </div>
            {tx.slice(0, 4).map((x) => (
              <div className="item sep" key={x.id}>
                <span className="ico"><Icon n={x.icon} size={18} /></span>
                <span className="stack grow" style={{ gap: 2 }}><span className="nm">{x.nome}</span><span className="muted">{diaLabel(x.data).split(',')[0]} · {x.info}</span></span>
                <span className={'val' + (x.cents > 0 ? ' in' : '')}>{m(signed(x.cents))}</span>
              </div>
            ))}
          </section>
        </div>
      </div>
    </main>
  )
}
