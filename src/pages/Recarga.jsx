import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useBank } from '../store.jsx'
import { rechargePhone } from '../api.js'
import { brl, foneMask } from '../format.js'
import Back from '../components/Back.jsx'
import Lume, { Confetti } from '../components/Lume.jsx'
import Comprovante from '../components/Comprovante.jsx'

const M = import.meta.env.BASE_URL + 'marcas/'
const OPS = [['Vivo', 'vivo.png'], ['Claro', 'claro.png'], ['TIM', 'tim.png'], ['Oi', 'oi.png']]
const VALORES = [1500, 2000, 3000, 5000, 10000]
const fmtData = (iso) => new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).replace(', ', ' às ')

export default function Recarga() {
  const { data, run } = useBank()
  const [op, setOp] = useState('')
  const [fone, setFone] = useState('')
  const [cents, setCents] = useState(0)
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [rec, setRec] = useState(null)
  const [comprov, setComprov] = useState(false)
  const d = fone.replace(/\D/g, '')
  const foneOk = d.length === 11 && d[2] === '9'
  const pronto = op && foneOk && cents && cents <= data.saldo

  const recarregar = async () => {
    setErro(''); setEnviando(true)
    try { setRec(await run(() => rechargePhone({ operadora: op, numero: d, cents }))); navigator.vibrate?.([15, 30, 15]) } catch (e) { setErro(e.message) }
    setEnviando(false)
  }

  if (rec) return (
    <main className="page narrow" style={{ gap: 22 }}>
      <header className="row gap12"><Back to="/" label="Voltar ao início" /><h1 className="title sm">Recarga feita</h1></header>
      <div className="entra stack grow gap10" style={{ alignItems: 'center', textAlign: 'center' }}>
        <div className="festa"><Lume mood="aprovado" size={112} /><Confetti /></div>
        <span className="num" style={{ fontFamily: 'var(--title)', fontSize: 30, fontWeight: 700 }}>{brl(cents)}</span>
        <span className="muted" style={{ fontSize: 14 }}>{op} · {fone}. Crédito liberado em instantes.</span>
        <dl className="dl" style={{ width: '100%', marginTop: 10, textAlign: 'left' }}>
          {[['Data', fmtData(rec.data)], ['Saldo após a recarga', brl(rec.saldoApos)], ['ID da transação', rec.id]].map(([k, v]) => <div key={k}><dt style={{ fontSize: 13 }}>{k}</dt><dd className="num" style={{ fontSize: 13 }}>{v}</dd></div>)}
        </dl>
        <div className="push stack gap10" style={{ width: '100%' }}>
          <button type="button" className="btn sec" onClick={() => setComprov(true)}>Compartilhar comprovante</button>
          <Link to="/" className="btn">Voltar ao início</Link>
        </div>
        {comprov && <Comprovante info={{
          cents, para: 'Recarga ' + op, de: data.user.nome, data: fmtData(rec.data), id: rec.id, banco: op,
          titulo: 'Comprovante de recarga', status: 'Recarga feita', frase: 'Prontinho, crédito no celular.',
          sub: fone + ' · ' + op, rotChave: 'Celular', chave: fone,
        }} onFechar={() => setComprov(false)} />}
      </div>
    </main>
  )

  return (
    <main className="page narrow" style={{ gap: 22 }}>
      <header className="row gap12"><Back to="/" label="Voltar ao início" /><h1 className="title sm">Recarga de celular</h1></header>
      <div className="entra stack grow gap18">
        <div className="field">Operadora
          <div className="ops" role="radiogroup" aria-label="Operadora">
            {OPS.map(([n, img]) => (
              <button key={n} type="button" role="radio" aria-checked={op === n} className="op" onClick={() => { setOp(n); navigator.vibrate?.(6) }}>
                <img src={M + img} alt={n} />
              </button>
            ))}
          </div>
        </div>
        <label className="field">Celular com DDD
          <input className={'input' + (d.length === 11 && !foneOk ? ' err' : '')} inputMode="tel" autoComplete="tel-national" placeholder="(11) 91234-5678" value={fone} onChange={(e) => setFone(foneMask(e.target.value))} />
        </label>
        <div className="field">Valor
          <div className="row gap8" style={{ flexWrap: 'wrap' }} role="radiogroup" aria-label="Valor da recarga">
            {VALORES.map((v) => <button key={v} type="button" role="radio" aria-checked={cents === v} className={'pill' + (cents === v ? '' : ' out')} onClick={() => setCents(v)}>{brl(v).replace(',00', '')}</button>)}
          </div>
          <span className={'hint' + (cents > data.saldo ? ' err' : '')}>{cents > data.saldo ? 'Valor maior que o saldo.' : 'Saldo disponível: ' + brl(data.saldo)}</span>
        </div>
        <span className="hint err" role="alert">{erro}</span>
        <button type="button" className="btn push" disabled={!pronto || enviando} onClick={recarregar}>{enviando ? 'Recarregando…' : cents ? `Recarregar ${brl(cents)}` : 'Recarregar'}</button>
      </div>
    </main>
  )
}
