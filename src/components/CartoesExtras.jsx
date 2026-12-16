import { useState } from 'react'
import { createPortal } from 'react-dom'
import { brl } from '../format.js'
import Icon from '../icons.jsx'
import Lume from './Lume.jsx'

// shortcut: fatura e limite fixos (mesmos R$ 340 das "Próximas contas"); vêm do back-end quando existir GET /cards/:id/invoice
const FATURA = 34000, LIMITE = 100000, FECHA = 20
const CASHBACK = 0.01, RESGATE = 1000

const diasAte = (dia) => {
  const h = new Date(), alvo = new Date(h.getFullYear(), h.getMonth() + (h.getDate() > dia ? 1 : 0), dia)
  return Math.ceil((alvo - new Date(h.toDateString())) / 864e5)
}
const doCartao = (t) => t.cents < 0 && /d[ée]bito|cr[ée]dito/i.test(t.info || '')

export function Fatura() {
  const [pagar, setPagar] = useState(false)
  const pct = Math.round((FATURA / LIMITE) * 100), dias = diasAte(FECHA)
  return (
    <section className="cx-fatura">
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <span className="stack" style={{ gap: 4 }}>
          <span className="cx-tag"><i />Fatura aberta</span>
          <b className="cx-valor num">{brl(FATURA)}</b>
          <span className="muted" style={{ fontSize: 13 }}>{dias === 0 ? 'Fecha hoje' : `Fecha em ${dias} ${dias === 1 ? 'dia' : 'dias'}`} · vence dia {FECHA}</span>
        </span>
        <button type="button" className="cx-pagar" onClick={() => setPagar(true)}>Pagar</button>
      </div>
      <div className="cx-limite">
        <div className="cx-barra" role="img" aria-label={`${pct}% do limite usado`}><i style={{ width: pct + '%' }} /></div>
        <div className="row" style={{ justifyContent: 'space-between', fontSize: 12 }}>
          <span className="muted">Usado <b className="num">{brl(FATURA)}</b></span>
          <span className="muted">Disponível <b className="num cx-disp">{brl(LIMITE - FATURA)}</b></span>
        </div>
      </div>
      {pagar && createPortal(<PagarFatura fechar={() => setPagar(false)} />, document.body)}
    </section>
  )
}

function PagarFatura({ fechar }) {
  const codigo = '00020126580014BR.GOV.BCB.PIX0136aurora-fatura-exemplo5204000053039865406340.005802BR5913BANCO AURORA6009SAO PAULO' // fictício
  const [ok, setOk] = useState(false)
  const copiar = async () => { try { await navigator.clipboard.writeText(codigo); setOk(true); setTimeout(() => setOk(false), 1500) } catch { /* sem permissão */ } }
  return (
    <div className="pixmenu-fundo escuro" onClick={fechar}>
      <div className="cobrar" role="dialog" aria-modal="true" aria-label="Pagar fatura" onClick={(e) => e.stopPropagation()}>
        <i className="grab" />
        <b style={{ fontSize: 18 }}>Pagar fatura de {brl(FATURA)}</b>
        <span className="muted" style={{ fontSize: 14 }}>Copie o código Pix e pague pelo app do seu banco, ou pela Área Pix daqui.</span>
        <div className="linhad"><span className="stack" style={{ gap: 2, minWidth: 0 }}><em>Pix copia e cola</em><b style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{codigo}</b></span>
          <button type="button" className="copiar" onClick={copiar}>{ok ? 'Copiado ✓' : 'Copiar'}</button></div>
        <span className="muted" style={{ fontSize: 12 }}>Código fictício, projeto de portfólio.</span>
        <button type="button" className="btn" onClick={fechar}>Pronto</button>
      </div>
    </div>
  )
}

export function Cashback({ tx }) {
  const m = new Date().getMonth()
  const gasto = tx.filter((t) => doCartao(t) && new Date(t.data).getMonth() === m).reduce((s, t) => s - t.cents, 0)
  const saldo = Math.round(gasto * CASHBACK), pct = Math.min(1, saldo / RESGATE), pode = saldo >= RESGATE
  return (
    <section className="cx-cash">
      <Lume mood={pode ? 'festa' : 'dinheiro'} size={78} />
      <span className="stack grow" style={{ gap: 4, minWidth: 0 }}>
        <span className="muted" style={{ fontSize: 12, fontWeight: 700, letterSpacing: '.04em' }}>CASHBACK · 1%</span>
        <b className="num" style={{ fontSize: 24 }}>{brl(saldo)}</b>
        <div className="cx-barra fino"><i style={{ width: pct * 100 + '%' }} /></div>
        <span className="muted" style={{ fontSize: 12 }}>{pode ? 'Pronto para resgatar!' : `Faltam ${brl(RESGATE - saldo)}`}</span>
      </span>
      <button type="button" className="cx-pagar sec" disabled={!pode}>Resgatar</button>
    </section>
  )
}

export function Compras({ tx }) {
  const ult = tx.filter(doCartao).sort((a, b) => new Date(b.data) - new Date(a.data)).slice(0, 5)
  if (!ult.length) return null
  return (
    <section className="stack" style={{ gap: 8 }}>
      <h2 className="cx-h">Compras no cartão</h2>
      <ul className="cx-lista">
        {ult.map((t) => (
          <li key={t.id}>
            <span className="cx-ic"><Icon n={t.icon || 'outros'} size={18} sw={2} /></span>
            <span className="stack" style={{ gap: 2, minWidth: 0 }}><b>{t.nome}</b><em>{t.info} · {new Date(t.data).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}</em></span>
            <b className="num">− {brl(-t.cents)}</b>
          </li>
        ))}
      </ul>
    </section>
  )
}
