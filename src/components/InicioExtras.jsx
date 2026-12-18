import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link, useNavigate } from 'react-router-dom'
import { brl, mesNome, monthKeyOf } from '../format.js'
import { resumoDoMes } from '../resumo.js'
import { compartilharResumo } from './resumoImagem.js'
import Icon from '../icons.jsx'

const ARTE = (n) => `${import.meta.env.BASE_URL}capi/${n}.webp`
const ler = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } }
const gravar = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* sem storage */ } }
const dia = 86400000
const inicioDia = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate())

/* ---------- Saudação: a capivara muda com a hora ---------- */
const PERIODOS = [
  [5, 'Boa madrugada', 'dormindo', 'Sem sono? Eu já tava no quinto.'],
  [12, 'Bom dia', 'cafe', 'Café na mão, números em ordem.'],
  [18, 'Boa tarde', 'ideia', 'Bora fazer o dinheiro render hoje.'],
  [24, 'Boa noite', 'dormindo', 'Dia fechado. Bora conferir as contas?'],
]
// reacao = [arte, frase] quando o dinheiro tem algo a dizer; de madrugada a Lume só quer dormir
export function Saudacao({ nome, reacao }) {
  const h = new Date().getHours()
  const [, saud, ...daHora] = PERIODOS.find(([ate]) => h < ate)
  const [arte, frase] = (h >= 5 && reacao) || daHora
  return (
    <div className="saud">
      <img className="saud-capi" src={ARTE(arte)} alt="" draggable={false} />
      <span className="stack" style={{ gap: 1, minWidth: 0 }}>
        <span className="muted" style={{ fontSize: 14 }}>{saud},</span>
        <h1 className="title" style={{ fontSize: 26 }}>{nome}</h1>
        <span className="saud-frase">{frase}</span>
      </span>
    </div>
  )
}

/* ---------- Stories da capivara ---------- */
const DICAS = [
  'Separar um pouco logo que o salário cai funciona melhor que guardar o que sobra no fim do mês.',
  'Revise as assinaturas no extrato: as pequenas somam rápido.',
  'Cofrinho com data de meta tende a ser cumprido mais vezes que um sem prazo.',
  'Antes de uma compra grande, espere 24 horas. Se ainda fizer sentido, compre.',
  'Bloqueie o cartão pelo app se não estiver usando. Desbloquear leva um toque.',
  'Defina limites por categoria em Gastos. Eu te aviso antes de estourar.',
]

// retrospectiva do mês: cada número vira um cartão do story
function slidesDoMes(r, v) {
  const nome = mesNome(r.mes), { dif } = r
  return [
    { id: 'abre', arte: 'festa', cor: '#C6F26B', texto: `Seu mês de ${nome} chegou! Foram ${r.compras} ${r.compras === 1 ? 'compra' : 'compras'}.`, grande: v(r.gasto) },
    { id: 'top', arte: 'sacolas', cor: '#FBBF24', texto: `${r.top.cat} foi onde você mais gastou: ${v(r.top.cents)}.`, grande: r.top.pct + '%' },
    { id: 'maior', arte: 'susto', cor: '#F472B6', texto: `Sua maior compra foi em ${r.maior.nome}.`, grande: v(r.maior.cents) },
    dif != null && { id: 'dif', arte: dif <= 0 ? 'rei' : 'compras', cor: '#5EEAD4', grande: dif ? `${Math.abs(dif)}% ${dif < 0 ? '↓' : '↑'}` : '=',
      texto: dif < 0 ? 'Você gastou menos que no mês anterior. Majestade das finanças!' : dif > 0 ? 'Você gastou mais que no mês anterior. Acontece, bora ajustar.' : 'Você gastou o mesmo que no mês anterior.' },
    { id: 'fim', arte: r.sobrou >= 0 ? 'investindo' : 'analista', cor: '#C6F26B', grande: v(Math.abs(r.sobrou)),
      texto: r.sobrou >= 0 ? `Foi o que sobrou em ${nome}. Mandou bem!` : `Foi o que faltou em ${nome}. Este mês a gente vira.`,
      acao: ['Compartilhar sem valores', () => compartilharResumo(r)] },
  ].filter(Boolean).map((s) => ({ titulo: 'Resumo de ' + nome, ...s }))
}

export function useStories({ tx, cofrinhos, ocultar }) {
  return useMemo(() => {
    const v = (c) => (ocultar ? 'R$ ••••' : brl(c))
    const resumo = resumoDoMes(tx)
    const agora = new Date(), semana = agora - 7 * dia
    const gastosSem = tx.filter((x) => x.cents < 0 && x.cat && new Date(x.data) >= semana)
    const totSem = -gastosSem.reduce((a, x) => a + x.cents, 0)
    const porCat = {}
    for (const x of gastosSem) porCat[x.cat] = (porCat[x.cat] || 0) - x.cents
    const top = Object.entries(porCat).sort((a, b) => b[1] - a[1])[0]
    const meta = [...cofrinhos].sort((a, b) => b.guardado / b.alvo - a.guardado / a.alvo)[0]
    return [
      resumo && { id: 'mes-' + resumo.mes, titulo: 'Seu mês', arte: 'festa', cor: '#A78BFA', slides: slidesDoMes(resumo, v) },
      { id: 'semana', titulo: 'Sua semana', arte: totSem > 30000 ? 'sacolas' : 'rei', cor: '#C6F26B',
        texto: totSem ? `Você gastou ${v(totSem)} nos últimos 7 dias.${top ? ` O que mais pesou foi ${top[0]}: ${v(top[1])}.` : ''}` : 'Nenhum gasto nos últimos 7 dias. Lenda.',
        acao: ['Ver gastos', '/gastos'] },
      meta && { id: 'meta', titulo: 'Sua meta', arte: 'dinheiro', cor: '#FBBF24',
        texto: `"${meta.nome}" está em ${Math.round((meta.guardado / meta.alvo) * 100)}%. Faltam ${v(Math.max(0, meta.alvo - meta.guardado))}. Cada moedinha conta.`,
        acao: ['Guardar agora', '/cofrinhos'] },
      { id: 'dica', titulo: 'Dica', arte: 'ideia', cor: '#5EEAD4',
        texto: DICAS[new Date().getDate() % DICAS.length], acao: null },
      { id: 'novo', titulo: 'Novidade', arte: 'smug', cor: '#F472B6',
        texto: 'Segure o botão do Pix e arraste até um atalho: pagar, cobrar, escanear QR ou copia e cola.', acao: null },
    ].filter(Boolean)
  }, [tx, cofrinhos, ocultar])
}

export function Stories({ lista }) {
  const [vistos, setVistos] = useState(() => ler('aurora.stories', []))
  const [aberto, setAberto] = useState(null)
  const slides = lista[aberto]?.slides
  // os stories comuns seguem em sequência; o resumo do mês é uma sequência própria
  const comuns = lista.filter((s) => !s.slides)
  const marcar = (id) => setVistos((v) => { if (v.includes(id)) return v; const n = [...v, id]; gravar('aurora.stories', n); return n })
  return (
    <>
      <div className="stories scrollx" role="list" aria-label="Stories">
        {lista.map((s, i) => (
          <button key={s.id} type="button" role="listitem" className={'story' + (vistos.includes(s.id) ? ' visto' : '')} style={{ '--cor': s.cor, '--i': i }}
            onClick={() => { setAberto(i); navigator.vibrate?.(6) }}>
            <span className="story-anel"><img src={ARTE(s.arte)} alt="" draggable={false} /></span>
            <span className="story-nome">{s.titulo}</span>
          </button>
        ))}
      </div>
      {aberto != null && createPortal(<StoryViewer lista={slides || comuns} ini={slides ? 0 : comuns.indexOf(lista[aberto])} marcar={slides ? () => marcar(lista[aberto].id) : marcar} fechar={() => setAberto(null)} />, document.body)}
    </>
  )
}

function StoryViewer({ lista, ini, marcar, fechar }) {
  const [i, setI] = useState(ini)
  const [pausa, setPausa] = useState(false)
  const [prog, setProg] = useState(0)
  const nav = useNavigate()
  const s = lista[i]
  const t0 = useRef(null)
  useEffect(() => { marcar(s.id); setProg(0); t0.current = null }, [i]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (pausa) return
    let raf; let base = performance.now() - prog * 5000
    const passo = (t) => {
      const k = Math.min(1, (t - base) / 5000); setProg(k)
      if (k >= 1) { if (i < lista.length - 1) setI(i + 1); else fechar(); return }
      raf = requestAnimationFrame(passo)
    }
    raf = requestAnimationFrame(passo)
    return () => cancelAnimationFrame(raf)
  }, [i, pausa]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const f = (e) => { if (e.key === 'Escape') fechar(); if (e.key === 'ArrowRight') ir(1); if (e.key === 'ArrowLeft') ir(-1) }; addEventListener('keydown', f); return () => removeEventListener('keydown', f) })
  const ir = (d) => { const n = i + d; if (n < 0) return setProg(0); if (n >= lista.length) return fechar(); setI(n) }
  const y0 = useRef(null)
  return (
    <div className="sv" style={{ '--cor': s.cor }} role="dialog" aria-modal="true" aria-label={'Story: ' + s.titulo}
      onPointerDown={(e) => { y0.current = e.clientY; t0.current = Date.now(); setPausa(true) }}
      onPointerUp={(e) => {
        setPausa(false)
        if (y0.current != null && e.clientY - y0.current > 90) return fechar() // arrastar para baixo fecha
        if (Date.now() - (t0.current || 0) < 250 && !e.target.closest('a,button')) ir(e.clientX < innerWidth / 3 ? -1 : 1)
      }}>
      <div className="sv-barras">{lista.map((x, k) => <i key={x.id}><b style={{ width: (k < i ? 1 : k === i ? prog : 0) * 100 + '%' }} /></i>)}</div>
      <div className="sv-topo"><img src={ARTE(s.arte)} alt="" /><b>{s.titulo}</b><button type="button" className="sv-x" onClick={fechar} aria-label="Fechar">✕</button></div>
      <div key={s.id} className="sv-corpo">
        <img className="sv-arte" src={ARTE(s.arte)} alt="" draggable={false} />
        {s.grande && <b className="sv-grande num">{s.grande}</b>}
        <p className="sv-texto">{s.texto}</p>
        {s.acao && <button type="button" className="sv-acao" onClick={() => { if (typeof s.acao[1] === 'function') { setPausa(true); s.acao[1]().catch(() => {}) } else { fechar(); nav(s.acao[1]) } }}>{s.acao[0]}</button>}
      </div>
    </div>
  )
}

/* ---------- Gráfico do saldo (30 dias), arrastável ---------- */
export function SaldoGrafico({ tx, saldo, ocultar }) {
  const pts = useMemo(() => {
    const hoje = inicioDia(new Date()), out = []
    for (let d = 29; d >= 0; d--) {
      const fim = +hoje - d * dia + dia // fim do dia d
      const depois = tx.filter((x) => +new Date(x.data) >= fim).reduce((a, x) => a + x.cents, 0)
      out.push([new Date(fim - dia), saldo - depois])
    }
    return out
  }, [tx, saldo])
  const [sel, setSel] = useState(null)
  const W = 300, H = 64
  const vs = pts.map(([, v]) => v), min = Math.min(...vs), max = Math.max(...vs), amp = max - min || 1
  const xy = pts.map(([, v], i) => [(i / (pts.length - 1)) * W, H - 6 - ((v - min) / amp) * (H - 14)])
  const linha = xy.map(([x, y], i) => (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1)).join(' ')
  const ref = useRef(null)
  const toca = (e) => { const r = ref.current.getBoundingClientRect(); setSel(Math.max(0, Math.min(pts.length - 1, Math.round(((e.clientX - r.left) / r.width) * (pts.length - 1))))) }
  const k = sel ?? pts.length - 1, var30 = vs[vs.length - 1] - vs[0]
  return (
    <div className="sgraf">
      <div className="row" style={{ justifyContent: 'space-between', fontSize: 12 }}>
        <span className="muted">{sel == null ? 'Últimos 30 dias' : pts[k][0].toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}</span>
        <b className={'num ' + (sel == null ? (var30 >= 0 ? 'sobe' : 'desce') : '')}>{ocultar ? '••••' : sel == null ? (var30 >= 0 ? '↑ ' : '↓ ') + brl(Math.abs(var30)) : brl(pts[k][1])}</b>
      </div>
      <svg ref={ref} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="sgraf-svg" role="img" aria-label={`Saldo nos últimos 30 dias, variação de ${brl(var30)}`}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); toca(e) }} onPointerMove={(e) => e.buttons && toca(e)} onPointerUp={() => setSel(null)} onPointerLeave={() => setSel(null)}>
        <defs><linearGradient id="sg-a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style={{ stopColor: 'var(--lime)', stopOpacity: 0.28 }} /><stop offset="1" style={{ stopColor: 'var(--lime)', stopOpacity: 0 }} /></linearGradient></defs>
        <path d={`${linha} L${W} ${H} L0 ${H}Z`} fill="url(#sg-a)" />
        <path d={linha} className="sgraf-l" vectorEffect="non-scaling-stroke" />
        {sel != null && <line x1={xy[k][0]} x2={xy[k][0]} y1="0" y2={H} className="sgraf-v" vectorEffect="non-scaling-stroke" />}
      </svg>
      {sel != null && <i className="sgraf-p" style={{ left: (xy[k][0] / W) * 100 + '%', top: (xy[k][1] / H) * 100 + '%' }} />}
    </div>
  )
}

/* ---------- Atalhos personalizáveis ---------- */
const TODOS = { pix: ['Pix', '/pix', 'pix'], guardar: ['Guardar', '/cofrinhos', 'cofre'], gastos: ['Gastos', '/gastos', 'gastos'], extrato: ['Extrato', '/extrato', 'extrato'], cartoes: ['Cartões', '/cartoes', 'cartao'], boleto: ['Boleto', '/boleto', 'boleto'], recarga: ['Recarga', '/recarga', 'celular'], investir: ['Investir', '/investimentos', 'invest'] }
export function Atalhos() {
  const [sel, setSel] = useState(() => ler('aurora.atalhos', ['pix', 'boleto', 'guardar', 'gastos']).filter((k) => TODOS[k]))
  const [edit, setEdit] = useState(false)
  const salvar = (n) => { setSel(n); gravar('aurora.atalhos', n); navigator.vibrate?.(8) }
  const fora = Object.keys(TODOS).filter((k) => !sel.includes(k))
  const mover = (k, d) => { const i = sel.indexOf(k), j = i + d; if (j < 0 || j >= sel.length) return; const n = [...sel]; [n[i], n[j]] = [n[j], n[i]]; salvar(n) }
  return (
    <section className="atalhos" aria-label="Atalhos">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h2 className="sec">Atalhos</h2>
        <button type="button" className="link" style={{ fontSize: 13 }} onClick={() => setEdit(!edit)}>{edit ? 'Pronto' : 'Editar'}</button>
      </div>
      <div className={'atl-grade' + (edit ? ' editando' : '')} style={{ '--n': Math.max(sel.length, 1) }}>
        {sel.map((k, i) => {
          const [l, to, ic] = TODOS[k]
          return edit ? (
            <div key={k} className="pillbtn atl" style={{ '--i': i }}>
              <span><Icon n={ic} size={18} /></span>{l}
              <i className="atl-ctrl">
                <button type="button" aria-label={'Mover ' + l + ' para a esquerda'} onClick={() => mover(k, -1)} disabled={!i}>‹</button>
                <button type="button" aria-label={'Remover ' + l} onClick={() => sel.length > 1 && salvar(sel.filter((x) => x !== k))}>✕</button>
                <button type="button" aria-label={'Mover ' + l + ' para a direita'} onClick={() => mover(k, 1)} disabled={i === sel.length - 1}>›</button>
              </i>
            </div>
          ) : <Link key={k} to={to} className="pillbtn"><span><Icon n={ic} size={18} /></span>{l}</Link>
        })}
      </div>
      {edit && fora.length > 0 && sel.length < 4 && (
        <div className="atl-pool">
          <span className="muted" style={{ fontSize: 12 }}>Adicionar (até 4):</span>
          {fora.map((k) => <button key={k} type="button" className="pill out" onClick={() => salvar([...sel, k])}>+ {TODOS[k][0]}</button>)}
        </div>
      )}
    </section>
  )
}

/* ---------- Próximas contas ---------- */
export function ProximasContas({ tx }) {
  const contas = useMemo(() => {
    const hoje = inicioDia(new Date()), mk = (d) => monthKeyOf(d)
    const m1 = mk(new Date(hoje.getFullYear(), hoje.getMonth() - 1, 1)), m2 = mk(new Date(hoje.getFullYear(), hoje.getMonth() - 2, 1))
    const de = (k) => tx.filter((x) => x.data.startsWith(k))
    // recorrente = mesmo nome e valor (±5%) nos dois meses anteriores
    const rec = de(m1).filter((x) => de(m2).some((y) => y.nome === x.nome && Math.abs(y.cents - x.cents) <= Math.abs(x.cents) * 0.05))
    const out = rec.map((x) => {
      const d = new Date(x.data).getDate()
      const pagoEsteMes = tx.some((y) => y.nome === x.nome && y.data.startsWith(mk(hoje)))
      const venc = pagoEsteMes || d < hoje.getDate() ? new Date(hoje.getFullYear(), hoje.getMonth() + 1, d) : new Date(hoje.getFullYear(), hoje.getMonth(), d)
      return { nome: x.nome, cents: x.cents, icon: x.icon, venc }
    })
    // shortcut: fatura fixa de exemplo (R$ 340, dia 20), igual à tela Cartões; vem da API de cartões quando existir
    const fat = new Date(hoje.getFullYear(), hoje.getMonth() + (hoje.getDate() > 20 ? 1 : 0), 20)
    out.push({ nome: 'Fatura do cartão', cents: -34000, icon: 'cartao', venc: fat })
    return out.map((c) => ({ ...c, dias: Math.round((c.venc - hoje) / dia) })).sort((a, b) => a.dias - b.dias).slice(0, 4)
  }, [tx])
  if (!contas.length) return null
  return (
    <section className="gcard contas" aria-labelledby="contas-t">
      <h2 id="contas-t" className="sec">Próximas contas</h2>
      {contas.map((c, i) => (
        <div key={c.nome} className={'conta' + (c.dias <= 3 ? ' urgente' : '')} style={{ '--i': i }}>
          <span className={'ico' + (c.cents > 0 ? ' in' : '')}><Icon n={c.icon} size={18} /></span>
          <span className="stack grow" style={{ gap: 1, minWidth: 0 }}>
            <b style={{ fontSize: 14 }}>{c.nome}</b>
            <span className="muted" style={{ fontSize: 12 }}>{c.venc.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}{c.cents > 0 ? ' · entrada prevista' : ''}</span>
          </span>
          <span className="stack" style={{ alignItems: 'flex-end', gap: 3 }}>
            <b className={'num' + (c.cents > 0 ? ' in' : '')} style={{ fontSize: 14 }}>{brl(Math.abs(c.cents))}</b>
            <span className="cdias">{c.dias === 0 ? 'hoje' : c.dias === 1 ? 'amanhã' : `em ${c.dias} dias`}</span>
          </span>
        </div>
      ))}
    </section>
  )
}
