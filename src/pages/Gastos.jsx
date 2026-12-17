import { useEffect, useMemo, useRef, useState } from 'react'
import { getSpending } from '../api.js'
import { useBank } from '../store.jsx'
import { brl, mesNome, monthKeyOf, diaLabel } from '../format.js'
import Back from '../components/Back.jsx'
import Lume from '../components/Lume.jsx'
import Icon from '../icons.jsx'

const COR = { Mercado: '#A78BFA', Transporte: '#2DD4BF', Lazer: '#FBBF24', Academia: '#F472B6', Outros: '#818CF8' }
// no escuro, --g0..--g5 (tons de um verde) trocam as cores por posição; no claro vale a cor da categoria
const cor = (c, i) => `var(--g${i}, ${COR[c] || '#94A3B8'})`
const ICON = { Mercado: 'mercado', Lazer: 'comida', Transporte: 'carro', Academia: 'saude', Outros: 'outros' }
const R = 54, VOLTA = 2 * Math.PI * R
const curto = (c) => 'R$ ' + Math.round(c / 100).toLocaleString('pt-BR')

// shortcut: limites ficam só neste navegador; com back-end real, salvar por usuário (ver BACKEND.md)
const LIM = 'aurora.limites'
const lerLim = () => { try { return JSON.parse(localStorage.getItem(LIM)) || {} } catch { return {} } }
const gravarLim = (l) => { try { localStorage.setItem(LIM, JSON.stringify(l)) } catch { /* sem storage */ } }

// conta do valor anterior até o novo (useCount é do saldo e guarda estado global, por isso um próprio aqui)
function useTween(alvo, ms = 700) {
  const [v, setV] = useState(0)
  const de = useRef(0)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { de.current = alvo; setV(alvo); return }
    const ini = de.current, t0 = performance.now(); let id
    const passo = (t) => {
      const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 4)
      de.current = Math.round(ini + (alvo - ini) * e); setV(de.current)
      if (k < 1) id = requestAnimationFrame(passo)
    }
    id = requestAnimationFrame(passo)
    return () => cancelAnimationFrame(id)
  }, [alvo, ms])
  return v
}

const vibra = (ms = 8) => navigator.vibrate?.(ms)

// números rolando como placar: cada dígito é uma fita 0–9 que desliza até o valor
function Odometro({ texto, className = '' }) {
  const chars = [...texto]
  return (
    <span className={'odo ' + className} aria-label={texto} role="text">
      {chars.map((ch, i) => {
        const pos = chars.length - i // chave pela posição a partir da direita: casas não trocam de lugar
        if (!/\d/.test(ch)) return <span key={'s' + pos} className="odo-s" aria-hidden="true">{ch}</span>
        return (
          <span key={'d' + pos} className="odo-d" aria-hidden="true">
            <span className="odo-f" style={{ transform: `translateY(${-+ch * 10}%)`, transitionDelay: `${pos * 35}ms` }}>
              {'0123456789'.split('').map((n) => <span key={n}>{n}</span>)}
            </span>
          </span>
        )
      })}
    </span>
  )
}

// rosca girável: arrastar gira; ao soltar, a categoria mais perto do topo encaixa e é escolhida
function Rosca({ lista, total, sel, escolher }) {
  const ref = useRef(null)
  const meios = useMemo(() => { let a = 0; return lista.map((c) => { const f = c.cents / total; const m = (a + f / 2) * 360; a += f; return m }) }, [lista, total])
  const [rot, setRot] = useState(0)
  const [arr, setArr] = useState(false)
  const g = useRef(null)
  const iSel = lista.findIndex((c) => c.cat === sel)
  // categoria escolhida por fora (lista) também gira para o topo
  useEffect(() => { if (iSel >= 0 && !g.current) setRot((r) => perto(r, -meios[iSel])) }, [iSel, meios])
  const ang = (e) => { const b = ref.current.getBoundingClientRect(); return (Math.atan2(e.clientY - (b.top + b.height / 2), e.clientX - (b.left + b.width / 2)) * 180) / Math.PI }
  const down = (e) => { g.current = { a: ang(e), r: rot, moveu: false }; ref.current.setPointerCapture(e.pointerId) }
  const move = (e) => {
    if (!g.current) return
    let d = ang(e) - g.current.a; d = ((d + 540) % 360) - 180
    if (Math.abs(d) > 4) { g.current.moveu = true; setArr(true) }
    if (g.current.moveu) setRot(g.current.r + d)
  }
  const up = (e) => {
    if (!g.current) return
    const { moveu } = g.current; g.current = null; setArr(false)
    if (moveu) {
      const topo = ((-rot % 360) + 360) % 360
      let melhor = 0, dm = 999
      meios.forEach((m, i) => { const d = Math.abs(((m - topo + 540) % 360) - 180); if (d < dm) { dm = d; melhor = i } })
      setRot(perto(rot, -meios[melhor])); escolher(lista[melhor].cat, true); vibra(12)
    } else {
      // toque: descobre o arco pelo ângulo
      const a = ((ang(e) + 90 - rot) % 360 + 360) % 360
      let acc = 0, alvo = null
      for (const c of lista) { const f = (c.cents / total) * 360; if (a >= acc && a < acc + f) { alvo = c.cat; break } acc += f }
      if (alvo) escolher(alvo === sel ? null : alvo)
    }
  }
  let ini = 0
  return (
    <svg ref={ref} className={'rosca' + (arr ? ' girando' : '')} viewBox="0 0 140 140" style={{ transform: `rotate(${-90 + rot}deg)` }}
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      role="img" aria-label={'Gastos por categoria: ' + lista.map((c) => `${c.cat} ${Math.round((c.cents / total) * 100)}%`).join(', ') + '. Gire para escolher.'}>
      <circle cx="70" cy="70" r={R} className="trilho-r" />
      {lista.map((c, i) => {
        const frac = c.cents / total, len = Math.max(frac * VOLTA - 5, 1)
        const el = <circle key={c.cat} cx="70" cy="70" r={R} style={{ stroke: cor(c.cat, i), '--i': i }} className={'arco' + (sel && sel !== c.cat ? ' apaga' : '') + (sel === c.cat ? ' on' : '')}
          strokeDasharray={`${len} ${VOLTA}`} strokeDashoffset={-ini} />
        ini += frac * VOLTA
        return el
      })}
    </svg>
  )
}
// ângulo equivalente ao alvo mais perto do atual (gira pelo caminho curto)
const perto = (de, alvo) => de + ((((alvo - de) % 360) + 540) % 360) - 180

// a capivara olha os números e escolhe o comentário mais útil
function insight({ lista, ant, limites, mes, atual, dif }) {
  const estourou = lista.find((c) => limites[c.cat] && c.cents > limites[c.cat])
  if (estourou) return ['susto', `Opa! ${estourou.cat} passou do limite em ${brl(estourou.cents - limites[estourou.cat])}. Segura a onda até o fim do mês.`]
  const perto = lista.find((c) => limites[c.cat] && c.cents > limites[c.cat] * 0.8)
  if (perto) return ['investindo', `${perto.cat} já usou ${Math.round((perto.cents / limites[perto.cat]) * 100)}% do limite. Ainda dá, mas com calma.`]
  const subiu = lista.map((c) => [c, (ant.find((a) => a.cat === c.cat) || {}).cents || 0]).filter(([, a]) => a).sort((x, y) => y[0].cents / y[1] - x[0].cents / x[1])[0]
  if (mes === atual && subiu && subiu[0].cents > subiu[1] * 1.15) return ['analista', `${subiu[0].cat} subiu ${Math.round((subiu[0].cents / subiu[1] - 1) * 100)}% em relação ao mês passado. Fica de olho.`]
  if (mes === atual && dif >= 10) return ['rei', `Você gastou ${dif}% menos que no mês passado. Majestade das finanças.`]
  return ['ideia', 'Defina um limite nas categorias abaixo e eu te aviso antes de estourar.']
}

// detalhe que cresce a partir do card tocado (FLIP: começa no retângulo do card e expande)
function Detalhe({ c, k, de, itens, lim, total, onClose, salvarLim }) {
  const [aberto, setAberto] = useState(false)
  const [fechando, setFechando] = useState(false)
  useEffect(() => { requestAnimationFrame(() => requestAnimationFrame(() => setAberto(true))) }, [])
  const fechar = () => { setFechando(true); setAberto(false); setTimeout(onClose, 380) }
  useEffect(() => { const f = (e) => e.key === 'Escape' && fechar(); addEventListener('keydown', f); return () => removeEventListener('keydown', f) })
  const ini = { top: de.top, left: de.left, width: de.width, height: de.height, borderRadius: 18 }
  const p = lim ? c.cents / lim : 0
  const max = Math.max(100000, Math.ceil((c.cents * 2) / 5000) * 5000)
  return (
    <div className={'gdet-fundo' + (aberto ? ' on' : '')} onClick={fechar}>
      <div className={'gdet' + (aberto ? ' on' : '') + (fechando ? ' sai' : '')} style={aberto ? { '--cor': k } : { ...ini, '--cor': k }} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={'Gastos com ' + c.cat}>
        <div className="row" style={{ justifyContent: 'space-between' }}>
          <span className="row gap10"><span className="ico gico" style={{ color: k, background: `color-mix(in srgb, ${k} 16%, transparent)` }}><Icon n={ICON[c.cat] || 'outros'} size={20} /></span><b style={{ fontSize: 18 }}>{c.cat}</b></span>
          <button type="button" className="circle" onClick={fechar} aria-label="Fechar">✕</button>
        </div>
        <div className="gdet-corpo">
          <Odometro texto={brl(c.cents)} className="gval grande" />
          <span className="muted" style={{ fontSize: 13 }}>{Math.round((c.cents / total) * 100)}% do mês · {itens.length} {itens.length === 1 ? 'compra' : 'compras'}</span>
          <div className="limedit">
            <div className="row" style={{ justifyContent: 'space-between' }}><span className="muted" style={{ fontSize: 13 }}>Limite mensal</span><b className="num">{lim ? curto(lim) : 'sem limite'}</b></div>
            <div className="gbar2 alto"><i style={{ width: Math.min(p, 1) * 100 + '%', background: p > 1 ? '#F43F5E' : p > 0.8 ? '#FB923C' : k }} /></div>
            <input type="range" min={0} max={max} step={1000} value={lim || 0} aria-label={`Limite para ${c.cat}`} style={{ '--cor': k }}
              onChange={(e) => { salvarLim(c.cat, +e.target.value); if (+e.target.value % 10000 === 0) vibra(5) }} />
            {lim > 0 && <span className={p > 1 ? 'estourou' : p > 0.8 ? 'perto' : 'muted'} style={{ fontSize: 13 }}>{p > 1 ? `Passou ${brl(c.cents - lim)}` : `Sobram ${brl(lim - c.cents)}`}</span>}
          </div>
          <h3 className="sec" style={{ marginTop: 6 }}>Compras</h3>
          {itens.map((x, i) => (
            <div key={x.id} className="row gdet-item" style={{ justifyContent: 'space-between', '--i': i }}>
              <span className="stack" style={{ gap: 1 }}><span>{x.nome}</span><span className="muted" style={{ fontSize: 12 }}>{diaLabel(x.data)}</span></span>
              <span className="num" style={{ fontWeight: 600 }}>{brl(-x.cents)}</span>
            </div>
          ))}
          {!itens.length && <span className="muted">Sem compras detalhadas.</span>}
        </div>
      </div>
    </div>
  )
}

export default function Gastos() {
  const { data } = useBank()
  const hoje = new Date()
  const atual = monthKeyOf(hoje)
  const meses = useMemo(() => Array.from({ length: 6 }, (_, i) => monthKeyOf(new Date(hoje.getFullYear(), hoje.getMonth() - 5 + i, 1))), [atual]) // eslint-disable-line react-hooks/exhaustive-deps
  const [mes, setMes] = useState(atual)
  const [dir, setDir] = useState('')
  const [dados, setDados] = useState({})
  const [sel, setSel] = useState(null)
  const [dia, setDia] = useState(null)
  const [limites, setLimites] = useState(lerLim)
  const [det, setDet] = useState(null) // { cat, rect }
  const [pulo, setPulo] = useState(0) // a capivara pula quando algo muda
  const fila = useRef(null)
  const sw = useRef(null)
  const [dx, setDx] = useState(0)
  useEffect(() => { if (fila.current) fila.current.scrollLeft = fila.current.scrollWidth }, [])
  useEffect(() => { fila.current?.querySelector('[aria-pressed="true"]')?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }) }, [mes])

  useEffect(() => {
    Promise.all(meses.map((k) => getSpending(k).then((l) => [k, l]))).then((r) => setDados(Object.fromEntries(r)))
  }, [meses])

  const iMes = meses.indexOf(mes), anterior = meses[iMes - 1]
  const irMes = (k) => { if (k === mes || !k) return; setDir(meses.indexOf(k) > iMes ? 'dir' : 'esq'); setMes(k); setSel(null); setDia(null); setPulo((n) => n + 1); vibra(10) }
  const escolher = (cat, girou) => { setSel(cat); setPulo((n) => n + 1); if (!girou) vibra(6) }

  const lista = useMemo(() => [...(dados[mes] || [])].sort((a, b) => b.cents - a.cents), [dados, mes])
  const soma = (k) => (dados[k] || []).reduce((a, x) => a + x.cents, 0)
  const total = soma(mes)
  const dif = anterior && soma(anterior) ? Math.round((1 - total / soma(anterior)) * 100) : 0
  const atualSel = lista.find((c) => c.cat === sel)

  const saidas = useMemo(() => data.tx.filter((x) => x.cents < 0 && x.cat && monthKeyOf(new Date(x.data)) === mes), [data.tx, mes])
  // fixo = mesmo nome e quase o mesmo valor (±5%) no mês anterior: conta que se repete
  const ant = useMemo(() => data.tx.filter((x) => x.cents < 0 && anterior && monthKeyOf(new Date(x.data)) === anterior), [data.tx, anterior])
  const fixo = saidas.filter((x) => ant.some((a) => a.nome === x.nome && Math.abs(a.cents - x.cents) <= Math.abs(x.cents) * 0.05)).reduce((a, x) => a - x.cents, 0)
  const variavel = total - fixo

  const [ano, m] = mes.split('-').map(Number)
  const nDias = mes === atual ? hoje.getDate() : new Date(ano, m, 0).getDate()
  const porDia = useMemo(() => {
    const d = Array(nDias).fill(0)
    for (const x of saidas) { const i = new Date(x.data).getDate() - 1; if (i < nDias && (!sel || x.cat === sel)) d[i] -= x.cents }
    return d
  }, [saidas, nDias, sel])
  const maxDia = Math.max(...porDia, 1), media = porDia.reduce((a, b) => a + b, 0) / nDias

  const evol = meses.map((k) => [k, soma(k)])
  const maxEv = Math.max(...evol.map(([, v]) => v), 1)
  const pts = evol.map(([, v], i) => [10 + i * 56, 86 - (v / maxEv) * 66])
  const linha = pts.map(([x, y], i) => (i ? 'L' : 'M') + x + ' ' + y).join(' ')

  const [humor, frase] = insight({ lista, ant: dados[anterior] || [], limites, mes, atual, dif })
  const pctShown = useTween(atualSel ? Math.round((atualSel.cents / total) * 100) : lista.length, 450)
  const salvarLim = (cat, v) => { const l = { ...limites }; if (v) l[cat] = v; else delete l[cat]; setLimites(l); gravarLim(l) }

  // arrastar para o lado troca o mês (só gesto horizontal claro; rosca, slider e gráfico têm o próprio gesto)
  const sDown = (e) => { if (e.target.closest('.rosca,input,.dias,.meses,.evol')) return; sw.current = { x: e.clientX, y: e.clientY, h: null } }
  const sMove = (e) => {
    const s = sw.current; if (!s) return
    const ddx = e.clientX - s.x, ddy = e.clientY - s.y
    if (s.h == null && Math.abs(ddx) + Math.abs(ddy) > 10) s.h = Math.abs(ddx) > Math.abs(ddy) * 1.3
    if (s.h) { setDx(ddx * (meses[iMes + (ddx < 0 ? 1 : -1)] ? 0.5 : 0.15)) }
  }
  const sUp = () => {
    const s = sw.current; sw.current = null; if (!s?.h) return
    if (dx < -45) irMes(meses[iMes + 1]); else if (dx > 45) irMes(meses[iMes - 1])
    setDx(0)
  }

  const detC = det && lista.find((c) => c.cat === det.cat)
  const detI = detC ? lista.indexOf(detC) : 0

  return (
    <main className="page has-tabs narrow gastos" style={{ gap: 18 }}>
      <header className="row gap12"><Back /><h1 className="title">Gastos</h1></header>

      <div className="meses scrollx" role="group" aria-label="Mês" ref={fila}>
        {meses.map((k) => <button key={k} type="button" className="pill cap" aria-pressed={mes === k} onClick={() => irMes(k)}>{mesNome(k).slice(0, 3)}</button>)}
      </div>

      <div className="gswipe" onPointerDown={sDown} onPointerMove={sMove} onPointerUp={sUp} onPointerCancel={sUp}
        style={{ transform: dx ? `translateX(${dx}px) rotate(${dx * 0.01}deg)` : undefined, transition: dx ? 'none' : undefined }}>
      <div key={mes} className={'gmes ' + dir}>
      <section className="ghero v3">
        {lista.length > 0 ? (
          <>
            <div className="roscaw">
              <Rosca key={mes} lista={lista} total={total} sel={sel} escolher={escolher} />
              <i className="ponteiro" aria-hidden="true" />
              <span className="centro">{atualSel ? <><b>{pctShown}%</b><em key={atualSel.cat} className="troca">{atualSel.cat}</em></> : <><b>{pctShown}</b><em className="troca">categorias</em></>}</span>
            </div>
            <div className="stack" style={{ gap: 6, minWidth: 0 }}>
              <span style={{ fontSize: 13, opacity: 0.75 }} className="cap">{atualSel ? atualSel.cat : `Total em ${mesNome(mes)}`}</span>
              <Odometro texto={brl(atualSel ? atualSel.cents : total)} className="gval" />
              {!atualSel && anterior && soma(anterior) > 0 && <span className={'gchip ' + (dif >= 0 ? 'bom' : 'ruim')}>{dif >= 0 ? '↓' : '↑'} {Math.abs(dif)}% vs {mesNome(anterior).slice(0, 3)}</span>}
              {atualSel && <button type="button" className="gchip limpa" onClick={() => escolher(null)}>Ver todas ✕</button>}
            </div>
          </>
        ) : <p style={{ margin: 0 }}>Sem gastos neste mês.</p>}
      </section>
      <p className="dicagira muted">Gire a rosca · arraste a tela para o lado para trocar o mês</p>

      <div className="capfala" aria-live="polite" key={frase + pulo}>
        <Lume mood={humor} size={64} className="capula" />
        <p>{frase}</p>
      </div>

      {lista.length > 0 && (
        <section className="gcard">
          <div className="row" style={{ justifyContent: 'space-between', alignItems: 'baseline' }}>
            <h2 className="sec">Ritmo do mês</h2>
            <span className="muted" style={{ fontSize: 12 }}>{dia != null ? `dia ${dia + 1}: ${brl(porDia[dia])}` : `média ${brl(Math.round(media))}/dia`}</span>
          </div>
          <div className="dias" key={mes + (sel || '')} role="img" aria-label={`Gasto por dia em ${mesNome(mes)}`} onPointerLeave={() => setDia(null)}>
            <i className="mediaL" style={{ bottom: `${(media / maxDia) * 100}%` }} />
            {porDia.map((v, i) => (
              <span key={i} className={'gdia' + (mes === atual && i === nDias - 1 ? ' hoje' : '') + (v === maxDia && v > 0 ? ' pico' : '') + (dia === i ? ' foco' : '')}
                onPointerEnter={() => setDia(i)} onClick={() => { setDia(dia === i ? null : i); vibra(4) }}>
                <i style={{ height: v ? Math.max((v / maxDia) * 100, 6) + '%' : '3px', '--i': i }} />
              </span>
            ))}
          </div>
          <div className="row muted" style={{ justifyContent: 'space-between', fontSize: 12 }}><span>dia 1</span><span>{mes === atual ? 'hoje' : `dia ${nDias}`}</span></div>
        </section>
      )}

      {total > 0 && (
        <section className="gcard">
          <h2 className="sec">Fixos e variáveis</h2>
          <div className="fxbar" role="img" aria-label={`Fixos ${brl(fixo)}, variáveis ${brl(variavel)}`}>
            <i className="fx" style={{ width: (fixo / total) * 100 + '%' }} /><i className="vr" style={{ width: (variavel / total) * 100 + '%' }} />
          </div>
          <div className="row" style={{ justifyContent: 'space-between', fontSize: 13 }}>
            <span className="stack" style={{ gap: 2 }}><span className="muted"><i className="dotc fx" />Fixos · se repetem todo mês</span><b className="num">{brl(fixo)}</b></span>
            <span className="stack" style={{ gap: 2, alignItems: 'flex-end' }}><span className="muted"><i className="dotc vr" />Variáveis</span><b className="num">{brl(variavel)}</b></span>
          </div>
        </section>
      )}

      {lista.length > 0 && (
        <section className="stack" style={{ gap: 8 }}>
          <h2 className="sec">Por categoria</h2>
          {lista.map((c, i) => {
            const k = cor(c.cat, i), lim = limites[c.cat]
            const p = lim ? Math.min(c.cents / lim, 1) : c.cents / total
            const est = lim ? (c.cents > lim ? 'estourou' : c.cents > lim * 0.8 ? 'perto' : 'ok') : ''
            const n = saidas.filter((x) => x.cat === c.cat).length
            return (
              <div key={c.cat} className={'gcat' + (sel === c.cat ? ' on' : '') + (est ? ' ' + est : '') + (det?.cat === c.cat ? ' fonte' : '')} style={{ '--cor': k, '--k': i }}>
                <button type="button" className="gcat-b" onClick={(e) => { escolher(c.cat); setDet({ cat: c.cat, rect: e.currentTarget.closest('.gcat').getBoundingClientRect() }) }}>
                  <span className="ico gico" style={{ background: `color-mix(in srgb, ${k} 16%, transparent)`, color: k }}><Icon n={ICON[c.cat] || 'outros'} size={18} /></span>
                  <span className="stack grow" style={{ gap: 6, minWidth: 0 }}>
                    <span className="row" style={{ justifyContent: 'space-between' }}>
                      <span style={{ fontWeight: 600 }}>{c.cat}</span>
                      <span className="num" style={{ fontWeight: 700 }}>{brl(c.cents)}</span>
                    </span>
                    <span className="gbar2"><i style={{ width: p * 100 + '%' }} /></span>
                    <span className="row muted" style={{ justifyContent: 'space-between', fontSize: 12 }}>
                      <span>{n} {n === 1 ? 'compra' : 'compras'}</span>
                      <span className={est}>{lim ? (est === 'estourou' ? `passou ${brl(c.cents - lim)}` : `de ${curto(lim)}`) : `${Math.round((c.cents / total) * 100)}% do mês`}</span>
                    </span>
                  </span>
                </button>
              </div>
            )
          })}
        </section>
      )}

      <section className="gcard">
        <h2 className="sec">Últimos 6 meses</h2>
        <svg className="evol" viewBox="0 0 300 110" role="img" aria-label={'Total gasto por mês: ' + evol.map(([k, v]) => `${mesNome(k)} ${brl(v)}`).join(', ')}>
          <defs><linearGradient id="evg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="var(--lilac2)" stopOpacity=".35" /><stop offset="1" stopColor="var(--lilac2)" stopOpacity="0" /></linearGradient></defs>
          <path d={`${linha} L${pts[5][0]} 92 L${pts[0][0]} 92Z`} fill="url(#evg)" />
          <path d={linha} className="evl" />
          {pts.map(([x, y], i) => (
            <g key={i} style={{ '--i': i }} className={'evp' + (meses[i] === mes ? ' on' : '')} onClick={() => irMes(meses[i])}>
              <circle cx={x} cy={y} r={14} fill="transparent" />
              <circle cx={x} cy={y} r={meses[i] === mes ? 6 : 4} />
              {meses[i] === mes && <text x={x} y={y - 12} textAnchor="middle">{curto(evol[i][1])}</text>}
              <text x={x} y={106} textAnchor="middle" className="evm">{mesNome(meses[i]).slice(0, 3)}</text>
            </g>
          ))}
        </svg>
      </section>
      </div>
      </div>

      {detC && <Detalhe c={detC} k={cor(detC.cat, detI)} de={det.rect} itens={saidas.filter((x) => x.cat === detC.cat)} lim={limites[detC.cat]} total={total}
        salvarLim={salvarLim} onClose={() => setDet(null)} />}
    </main>
  )
}
