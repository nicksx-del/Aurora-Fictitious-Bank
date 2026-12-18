import { useCallback, useEffect, useMemo, useState } from 'react'
import { useBank } from '../store.jsx'
import { getInvestments, getMarket, tradeAsset } from '../api.js'
import { brl, centsFrom } from '../format.js'
import Back from '../components/Back.jsx'
import Lume from '../components/Lume.jsx'

const M = import.meta.env.BASE_URL + 'marcas/'
const ABAS = [['carteira', 'Minha carteira'], ['renda', 'Renda fixa'], ['cripto', 'Cripto'], ['acao', 'Ações']]
const pct = (v) => (v >= 0 ? '▲ ' : '▼ ') + Math.abs(v * 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '%'
// preço pequeno (cripto barata, dólar) ganha mais casas para a variação aparecer
const fmtPreco = (c) => (c < 1000 ? (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2 }) : brl(c))

function Grafico({ serie, sobe, alto = 36, largo = 64, cheio = false }) {
  const min = Math.min(...serie), max = Math.max(...serie), amp = max - min || 1
  const pts = serie.map((v, i) => `${((i / (serie.length - 1)) * largo).toFixed(1)},${(alto - 3 - ((v - min) / amp) * (alto - 6)).toFixed(1)}`)
  return (
    <svg viewBox={`0 0 ${largo} ${alto}`} width={cheio ? '100%' : largo} height={alto} preserveAspectRatio="none" className={'inv-graf ' + (sobe ? 'sobe' : 'desce')} aria-hidden="true">
      {cheio && <polygon points={`0,${alto} ${pts.join(' ')} ${largo},${alto}`} className="area" />}
      <polyline points={pts.join(' ')} fill="none" strokeWidth={cheio ? 2.2 : 1.8} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  )
}

function Ordem({ a, pos, saldo, fechar, feito }) {
  const [lado, setLado] = useState('compra')
  const [cents, setCents] = useState(0)
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const limite = lado === 'compra' ? saldo : pos?.valor || 0
  const enviar = async (tudo = false) => {
    setErro(''); setEnviando(true)
    try { await feito(() => tradeAsset({ sym: a.sym, lado, cents, tudo })); fechar() } catch (e) { setErro(e.message); setEnviando(false) }
  }
  const lucro = pos ? pos.valor - pos.custo : 0
  return (
    <div className="pixmenu-fundo escuro" onClick={fechar}>
      <div className="cobrar inv-ordem" role="dialog" aria-modal="true" aria-label={a.nome} onClick={(e) => e.stopPropagation()}>
        <i className="grab" />
        <div className="row gap12" style={{ width: '100%' }}>
          <span className="inv-logo grande"><img src={M + a.logo} alt="" /></span>
          <span className="stack" style={{ gap: 2, textAlign: 'left' }}><b>{a.nome}</b><span className="muted" style={{ fontSize: 13 }}>{a.sym}{a.juros ? ` · ${(a.juros * 100).toLocaleString('pt-BR')}% ao ano` : ''}</span></span>
          <span className="stack" style={{ gap: 2, marginLeft: 'auto', textAlign: 'right' }}><b className="num">{fmtPreco(a.preco)}</b><span className={'num inv-var ' + (a.varDia >= 0 ? 'sobe' : 'desce')}>{pct(a.varDia)} hoje</span></span>
        </div>
        <Grafico serie={a.serie} sobe={a.serie.at(-1) >= a.serie[0]} alto={110} largo={300} cheio />
        <span className="muted" style={{ fontSize: 12, alignSelf: 'flex-start', marginTop: -8 }}>Últimos 30 dias</span>
        {pos && (
          <dl className="dl" style={{ width: '100%' }}>
            <div><dt>Você tem</dt><dd className="num">{brl(pos.valor)}</dd></div>
            <div><dt>{lucro >= 0 ? 'Ganho' : 'Perda'}</dt><dd className={'num inv-var ' + (lucro >= 0 ? 'sobe' : 'desce')}>{lucro >= 0 ? '+ ' : '− '}{brl(Math.abs(lucro))}</dd></div>
          </dl>
        )}
        <div className="seg" role="group" aria-label="Comprar ou vender">
          <button type="button" aria-pressed={lado === 'compra'} onClick={() => { setLado('compra'); setCents(0) }}>Investir</button>
          <button type="button" aria-pressed={lado === 'venda'} disabled={!pos} onClick={() => { setLado('venda'); setCents(0) }}>Resgatar</button>
        </div>
        <input className={'input big' + (cents > limite ? ' err' : '')} value={brl(cents)} onChange={(e) => setCents(centsFrom(e.target.value))} inputMode="numeric" aria-label="Valor" />
        <span className={'hint' + (cents > limite ? ' err' : '')} style={{ alignSelf: 'flex-start' }}>
          {lado === 'compra' ? 'Saldo na conta: ' + brl(saldo) : 'Disponível para resgate: ' + brl(limite)}
        </span>
        <span className="hint err" role="alert">{erro}</span>
        <button type="button" className="btn" style={{ width: '100%' }} disabled={enviando || cents < 100 || cents > limite} onClick={() => enviar()}>
          {enviando ? 'Enviando…' : lado === 'compra' ? 'Investir ' + brl(cents) : 'Resgatar ' + brl(cents)}
        </button>
        {lado === 'venda' && <button type="button" className="link" disabled={enviando} onClick={() => enviar(true)}>Resgatar tudo</button>}
        <span className="muted" style={{ fontSize: 12 }}>Cotações simuladas. Banco fictício, sem dinheiro real.</span>
      </div>
    </div>
  )
}

export default function Investimentos() {
  const { data, run } = useBank()
  const [mercado, setMercado] = useState(null)
  const [carteira, setCarteira] = useState([])
  const [aba, setAba] = useState('carteira')
  const [sel, setSel] = useState(null)
  const [erro, setErro] = useState('')

  const atualizar = useCallback(() => Promise.all([getMarket(), getInvestments()]).then(([m, c]) => { setMercado(m); setCarteira(c); setErro('') }).catch((e) => setErro(e.message)), [])
  // cotações mudam o tempo todo: atualiza a cada 5 s com a tela aberta
  useEffect(() => { atualizar(); const t = setInterval(atualizar, 5000); return () => clearInterval(t) }, [atualizar])

  const pos = useMemo(() => Object.fromEntries(carteira.map((p) => [p.sym, p])), [carteira])
  const total = carteira.reduce((s, p) => s + p.valor, 0), custo = carteira.reduce((s, p) => s + p.custo, 0)
  const lucro = total - custo
  const abaReal = aba === 'carteira' && !carteira.length ? 'renda' : aba
  const lista = mercado ? (abaReal === 'carteira' ? mercado.filter((a) => pos[a.sym]) : mercado.filter((a) => a.tipo === abaReal)) : []
  const atual = sel && mercado?.find((a) => a.sym === sel)

  return (
    <main className="page narrow" style={{ gap: 18 }}>
      <header className="row gap12"><Back to="/" label="Voltar ao início" /><h1 className="title sm">Investimentos</h1></header>

      <section className="hero" aria-label="Total investido">
        <span className="muted" style={{ fontSize: 15 }}>Total investido</span>
        <span className="v num">{brl(total)}</span>
        {carteira.length > 0
          ? <span className={'num inv-var ' + (lucro >= 0 ? 'sobe' : 'desce')}>{lucro >= 0 ? '▲ + ' : '▼ − '}{brl(Math.abs(lucro))}{custo ? ` (${pct(lucro / custo).slice(2)})` : ''} desde que você investiu</span>
          : <span className="muted" style={{ fontSize: 14 }}>Escolha um investimento abaixo para começar.</span>}
      </section>

      <div className="row gap8 scrollx" role="tablist" aria-label="Tipo de investimento">
        {ABAS.map(([id, l]) => <button key={id} type="button" role="tab" className="pill" aria-selected={abaReal === id} disabled={id === 'carteira' && !carteira.length} onClick={() => setAba(id)}>{l}</button>)}
      </div>

      {erro && <span className="hint err" role="alert">{erro}</span>}
      {!mercado ? <div className="stack" style={{ alignItems: 'center', padding: 30 }}><Lume mood="investindo" size={90} /><span className="muted">Buscando cotações…</span></div> : (
        <ul className="inv-lista" role="tabpanel">
          {lista.map((a) => (
            <li key={a.sym}>
              <button type="button" className="inv-item" onClick={() => setSel(a.sym)}>
                <span className="inv-logo"><img src={M + a.logo} alt="" /></span>
                <span className="stack" style={{ gap: 2, minWidth: 0, textAlign: 'left' }}>
                  <b className="ell">{a.nome}</b>
                  <span className="muted" style={{ fontSize: 12.5 }}>{pos[a.sym] ? 'Você tem ' + brl(pos[a.sym].valor) : a.sym}</span>
                </span>
                <Grafico serie={a.serie.slice(-12)} sobe={a.varDia >= 0} />
                <span className="stack" style={{ gap: 2, textAlign: 'right' }}>
                  <b className="num">{fmtPreco(a.preco)}</b>
                  <span key={a.preco} className={'num inv-var pisca ' + (a.varDia >= 0 ? 'sobe' : 'desce')}>{pct(a.varDia)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <p className="muted" style={{ fontSize: 12, textAlign: 'center', margin: 0 }}>Cotações simuladas, atualizadas a cada 5 segundos. Os logos são das empresas reais, usados só como ilustração.</p>

      {atual && <Ordem a={atual} pos={pos[atual.sym]} saldo={data.saldo} fechar={() => setSel(null)} feito={async (fn) => { await run(fn); await atualizar() }} />}
    </main>
  )
}
