import { useEffect, useState } from 'react'
import { brl } from '../format.js'
import Lume from './Lume.jsx'

// shortcut: estado do congelamento (desde quando, descongelar automático, funções pausadas) fica no navegador; com back-end real vem do cartão (ver BACKEND.md)
const KEY = 'aurora.gelo'
const ler = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return {} } }
const gravar = (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)) } catch { /* sem storage */ } }
export const gelo = {
  get: (id) => ler()[id] || {},
  set: (id, dados) => { const t = ler(); t[id] = { ...t[id], ...dados }; gravar(t) },
}

const desde = (ms) => {
  const m = Math.floor(ms / 60000)
  if (m < 1) return 'agora mesmo'
  if (m < 60) return `há ${m} min`
  const h = Math.floor(m / 60)
  return h < 24 ? `há ${h} h ${m % 60} min` : `há ${Math.floor(h / 24)} dia(s)`
}

// tentativas fictícias que "aparecem" com o tempo, para o painel não ficar vazio na demonstração
const MODELO = [[2, 'Loja Exemplo Online', 8990, 'Compra online'], [9, 'Lanchonete da Praça', 1850, 'Aproximação'], [31, 'Assinatura de streaming', 2990, 'Cobrança recorrente']]

export function PainelGelo({ c, onDescongelar }) {
  const g = gelo.get(c.id)
  const [, tick] = useState(0)
  const [auto, setAuto] = useState(g.auto || null)
  useEffect(() => { const t = setInterval(() => tick((x) => x + 1), 15000); return () => clearInterval(t) }, [])
  useEffect(() => { if (auto && Date.now() >= auto) { gelo.set(c.id, { auto: null }); onDescongelar() } })
  const t0 = g.desde || Date.now(), agora = Date.now()
  const tentativas = MODELO.filter(([min]) => agora - t0 >= min * 60000)
  const escolher = (ms) => { const v = ms ? Date.now() + ms : null; setAuto(v); gelo.set(c.id, { auto: v }); navigator.vibrate?.(8) }
  const amanha = () => { const d = new Date(); d.setDate(d.getDate() + 1); d.setHours(8, 0, 0, 0); return d - Date.now() }

  return (
    <div className="pgelo">
      <div className="row gap12">
        <Lume mood="congelada" size={64} />
        <span className="stack" style={{ gap: 2 }}>
          <b style={{ fontSize: 16 }}>Cartão congelado</b>
          <span className="muted" style={{ fontSize: 13 }}>{desde(agora - t0)} · nenhuma compra passa</span>
        </span>
      </div>

      <div className="stack" style={{ gap: 8 }}>
        <span className="muted" style={{ fontSize: 12, fontWeight: 700 }}>DESCONGELAR SOZINHO</span>
        <div className="row gap8" role="group" aria-label="Descongelar automaticamente">
          {[['1 hora', 3600000], ['Amanhã, 8h', 'amanha'], ['Só manual', null]].map(([l, v]) => {
            const ativo = v === null ? !auto : auto && (v === 'amanha' ? Math.abs(auto - (Date.now() + amanha())) < 60000 : Math.abs(auto - Date.now() - v) < 3600000 && !(Math.abs(auto - (Date.now() + amanha())) < 60000))
            return <button key={l} type="button" className="pill" aria-pressed={!!ativo} onClick={() => escolher(v === 'amanha' ? amanha() : v)}>{l}</button>
          })}
        </div>
        {auto && <span className="muted" style={{ fontSize: 12 }}>Volta a funcionar em {new Date(auto).toLocaleString('pt-BR', { weekday: 'short', hour: '2-digit', minute: '2-digit' })}.</span>}
      </div>

      <div className="stack" style={{ gap: 6 }}>
        <span className="muted" style={{ fontSize: 12, fontWeight: 700 }}>TENTATIVAS BARRADAS</span>
        {tentativas.length ? tentativas.map(([min, nome, cents, tipo], i) => (
          <div key={nome} className="tbarrada" style={{ '--i': i }}>
            <span className="tb-x" aria-hidden="true">✕</span>
            <span className="stack grow" style={{ gap: 1 }}><b style={{ fontSize: 13.5 }}>{nome}</b><span className="muted" style={{ fontSize: 12 }}>{tipo} · {new Date(t0 + min * 60000).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</span></span>
            <span className="num" style={{ fontSize: 13.5, textDecoration: 'line-through', opacity: 0.7 }}>{brl(cents)}</span>
          </div>
        )) : <span className="muted" style={{ fontSize: 13 }}>Nenhuma por enquanto. Se alguém tentar usar, aparece aqui.</span>}
      </div>
    </div>
  )
}

// controle por função: pausar só uma parte do cartão
const FUNCOES = [['online', 'Compras online', 'Sites e apps'], ['nfc', 'Aproximação', 'Pagar encostando'], ['saque', 'Saques', 'Caixas eletrônicos']]
export function Funcoes({ c }) {
  const [f, setF] = useState(() => gelo.get(c.id).funcoes || {})
  useEffect(() => setF(gelo.get(c.id).funcoes || {}), [c.id])
  const alternar = (k) => { const n = { ...f, [k]: !f[k] }; setF(n); gelo.set(c.id, { funcoes: n }); navigator.vibrate?.(8) }
  return (
    <div className="funcoes">
      <span className="muted" style={{ fontSize: 12, fontWeight: 700 }}>CONGELAR SÓ UMA PARTE</span>
      {FUNCOES.map(([k, l, d]) => (
        <label key={k} className={'funcao' + (f[k] ? ' off' : '')}>
          <span className="stack" style={{ gap: 1 }}><b style={{ fontSize: 14 }}>{l}</b><span className="muted" style={{ fontSize: 12 }}>{f[k] ? 'Congelado' : d}</span></span>
          <input type="checkbox" role="switch" checked={!f[k]} onChange={() => alternar(k)} disabled={c.bloq} aria-label={l} />
          <i aria-hidden="true" />
        </label>
      ))}
    </div>
  )
}
