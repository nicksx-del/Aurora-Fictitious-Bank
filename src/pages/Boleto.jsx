import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useBank } from '../store.jsx'
import { payBoleto } from '../api.js'
import { brl } from '../format.js'
import { formatarBoleto, gerarBoleto, lerBoleto } from '../boleto.js'
import Back from '../components/Back.jsx'
import Lume, { Confetti } from '../components/Lume.jsx'
import Comprovante from '../components/Comprovante.jsx'

const TITULOS = ['Pagar boleto', 'Revise o boleto', 'Boleto pago']
const fmtData = (iso) => new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).replace(', ', ' às ')
const fmtDia = (iso) => (iso ? new Date(iso + 'T12:00:00').toLocaleDateString('pt-BR') : 'Sem vencimento')
// boleto fictício que vence daqui a 5 dias, para quem quer testar sem ter um de verdade
const exemplo = () => gerarBoleto({ banco: '237', cents: 18990, venc: new Date(Date.now() + 5 * 864e5).toISOString().slice(0, 10) })

export default function Boleto() {
  const { data, run } = useBank()
  const [passo, setPasso] = useState(0)
  const [codigo, setCodigo] = useState('')
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [rec, setRec] = useState(null)
  const [comprov, setComprov] = useState(false)
  const b = lerBoleto(codigo)
  const digitos = codigo.replace(/\D/g, '').length
  const vencido = b?.venc && b.venc < new Date().toISOString().slice(0, 10)

  const colar = async () => { try { setCodigo(formatarBoleto(await navigator.clipboard.readText())) } catch { setErro('Não consegui ler a área de transferência. Cole no campo.') } }
  const pagar = async () => {
    setErro(''); setEnviando(true)
    try { setRec(await run(() => payBoleto({ codigo: b.codigo }))); setPasso(2); navigator.vibrate?.([15, 30, 15]) } catch (e) { setErro(e.message) }
    setEnviando(false)
  }

  return (
    <main className="page narrow" style={{ gap: 22 }}>
      <header className="row gap12">
        {passo === 1 ? <Back onClick={() => { setErro(''); setPasso(0) }} /> : <Back to="/" label="Voltar ao início" />}
        <h1 className="title sm">{TITULOS[passo]}</h1>
      </header>

      {passo === 0 && (
        <div className="entra stack grow gap18">
          <label className="field">Código de barras
            <textarea className={'input' + (digitos === 47 && !b ? ' err' : '')} style={{ height: 96, paddingTop: 14, resize: 'none', fontFamily: 'ui-monospace, monospace', fontSize: 15 }}
              inputMode="numeric" value={codigo} onChange={(e) => { setErro(''); setCodigo(formatarBoleto(e.target.value)) }} placeholder="Digite ou cole os 47 números" aria-describedby="bh" />
            <span id="bh" className={'hint' + (digitos === 47 && !b ? ' err' : '')}>
              {digitos === 47 && !b ? 'Código inválido. Confira os números.' : `${digitos} de 47 números`}
            </span>
          </label>
          <div className="row gap8">
            <button type="button" className="pill out" onClick={colar}>Colar código</button>
            <button type="button" className="pill out" onClick={() => setCodigo(formatarBoleto(exemplo()))}>Usar boleto de exemplo</button>
          </div>
          <span className="hint err" role="alert">{erro}</span>
          <button type="button" className="btn push" disabled={!b} onClick={() => setPasso(1)}>Continuar</button>
        </div>
      )}

      {passo === 1 && b && (
        <div className="entra stack grow gap18">
          <div className="stack" style={{ gap: 4 }}>
            <span className="muted" style={{ fontSize: 14 }}>Você vai pagar</span>
            <span className="num" style={{ fontFamily: 'var(--title)', fontSize: 40, fontWeight: 700 }}>{brl(b.cents)}</span>
          </div>
          <dl className="dl">
            {[['Banco emissor', b.banco], ['Vencimento', fmtDia(b.venc) + (vencido ? ' (vencido)' : '')], ['Pagamento', 'Hoje'], ['Saldo disponível', brl(data.saldo)]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
          {vencido && <p className="muted" style={{ margin: 0, lineHeight: 1.5 }}>Boleto vencido pode ter multa e juros cobrados por quem emitiu.</p>}
          <span className="hint err" role="alert">{erro}</span>
          <div className="push stack gap8">
            <button type="button" className="btn" disabled={enviando || b.cents > data.saldo} onClick={pagar}>{enviando ? 'Pagando…' : b.cents > data.saldo ? 'Saldo insuficiente' : 'Confirmar pagamento'}</button>
          </div>
        </div>
      )}

      {passo === 2 && rec && (
        <div className="entra stack grow gap10" style={{ alignItems: 'center', textAlign: 'center' }}>
          <div className="festa"><Lume mood="aprovado" size={112} /><Confetti /></div>
          <h2 style={{ margin: '6px 0 0', fontFamily: 'var(--title)', fontSize: 24, fontWeight: 700 }}>Boleto pago</h2>
          <span className="num" style={{ fontFamily: 'var(--title)', fontSize: 30, fontWeight: 700 }}>{brl(rec.cents)}</span>
          <dl className="dl" style={{ width: '100%', marginTop: 10, textAlign: 'left' }}>
            {[['Data', fmtData(rec.data)], ['Banco emissor', rec.banco], ['Saldo após o pagamento', brl(rec.saldoApos)], ['ID da transação', rec.id]].map(([k, v]) => <div key={k}><dt style={{ fontSize: 13 }}>{k}</dt><dd className="num" style={{ fontSize: 13 }}>{v}</dd></div>)}
          </dl>
          <div className="push stack gap10" style={{ width: '100%' }}>
            <button type="button" className="btn sec" onClick={() => setComprov(true)}>Compartilhar comprovante</button>
            <Link to="/" className="btn">Voltar ao início</Link>
          </div>
          {comprov && <Comprovante info={{
            cents: rec.cents, para: rec.banco, de: data.user.nome, data: fmtData(rec.data), id: rec.id,
            titulo: 'Comprovante de boleto', status: 'Boleto pago', frase: 'Prontinho, boleto pago.',
            sub: 'Vencimento ' + fmtDia(rec.venc), rotChave: 'Código', chave: formatarBoleto(rec.codigo).slice(0, 24) + '…', banco: rec.banco,
          }} onFechar={() => setComprov(false)} />}
        </div>
      )}
    </main>
  )
}
