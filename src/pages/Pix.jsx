import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLocation } from 'react-router-dom'
import { Link } from 'react-router-dom'
import { useBank } from '../store.jsx'
import { pixTransfer } from '../api.js'
import { brl, centsFrom } from '../format.js'
import Back from '../components/Back.jsx'
import Lume, { Confetti } from '../components/Lume.jsx'
import Comprovante from '../components/Comprovante.jsx'
import { Cobrar, Scanner } from '../components/TabBar.jsx'
import Icon from '../icons.jsx'

const CONTATOS = [
  { nome: 'Lucas Martins', ini: 'LM', chave: 'lucas.m@email.com', banco: 'Banco Aurora' },
  { nome: 'Júlia Ramos', ini: 'JR', chave: '(35) 99812-4471', banco: 'Banco Fictício S.A.' },
  { nome: 'Academia Ponto Fit', ini: 'PF', chave: '12.345.678/0001-90', banco: 'Cooperativa Exemplo', cat: 'Academia' },
]
const PIX = import.meta.env.BASE_URL + 'pix-simbolo.png'
const TITULOS = ['Para quem?', 'Quanto?', 'Revise o Pix', 'Comprovante']
const titulo = (p) => (p < 0 ? 'Pix' : TITULOS[p])

export function tipoChave(k) {
  const dig = k.replace(/\D/g, '')
  if (/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(k)) return 'E-mail'
  if (dig.length === 14 && /[./]/.test(k)) return 'CNPJ'
  if (dig.length === 11 && /[.-]/.test(k) && !/[()]/.test(k)) return 'CPF'
  if (dig.length >= 10 && dig.length <= 11) return 'Celular'
  if (/^[0-9a-f-]{32,36}$/i.test(k)) return 'Chave aleatória'
  return null
}

export default function Pix() {
  const { data, run } = useBank()
  const saldo = data.saldo
  const { state } = useLocation()
  const [passo, setPasso] = useState(state?.chave || state?.direto ? 0 : -1) // -1 = central do Pix
  const [cobrar, setCobrar] = useState(false)
  const [scan, setScan] = useState(false)
  const [chave, setChave] = useState(state?.chave || '')
  const [dest, setDest] = useState(null)
  const [cents, setCents] = useState(state?.cents || 0)
  const [msg, setMsg] = useState('')
  const [rec, setRec] = useState(null)
  const [comprov, setComprov] = useState(false)
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)

  // o leitor de QR navega para cá com a chave: entra direto na transferência
  useEffect(() => { if (state?.chave) { setChave(state.chave); setCents(state.cents || 0); setDest(null); setPasso(0); setScan(false) } }, [state])
  const colar = async () => {
    let t = ''
    try { t = (await navigator.clipboard.readText()).trim().slice(0, 80) } catch { /* sem permissão: abre vazio */ }
    setChave(t); setDest(null); setPasso(0)
  }

  const pixTx = data.tx.filter((t) => /pix/i.test(t.info || ''))
  const ultimos = [...pixTx].sort((x, y) => new Date(y.data) - new Date(x.data)).slice(0, 4)
  const dia = new Date().toDateString()
  const hoje = pixTx.filter((t) => new Date(t.data).toDateString() === dia).reduce((a, t) => (t.cents > 0 ? { ...a, entrou: a.entrou + t.cents } : { ...a, saiu: a.saiu - t.cents }), { entrou: 0, saiu: 0 })

  const k = chave.trim()
  const tipo = tipoChave(k)
  const d = dest || { nome: 'Destinatário da chave', ini: '?', banco: k }
  const excede = cents > saldo
  const valorInvalido = cents <= 0 || excede

  const confirmar = async () => {
    setErro(''); setEnviando(true)
    try {
      setRec(await run(() => pixTransfer({ chave: k, nome: d.nome, banco: d.banco, cents, msg: msg.trim(), cat: d.cat })))
      setPasso(3)
    } catch (e) { setErro(e.message) }
    setEnviando(false)
  }

  const fmtData = (iso) => new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).replace(', ', ' às ')

  return (
    <main className="page narrow" style={{ gap: 22 }}>
      <header className="row gap12">
        {passo === -1 || passo === 3 ? <Back to="/" label="Voltar ao início" /> : <Back onClick={() => setPasso(passo - 1)} />}
        <h1 className="title sm">{titulo(passo)}</h1>
      </header>
      {passo >= 0 && passo < 3 && (
        <div className="steps" role="progressbar" aria-label={`Etapa ${passo + 1} de 3`} aria-valuemin="1" aria-valuemax="3" aria-valuenow={passo + 1}>
          {[0, 1, 2].map((i) => <i key={i} className={i <= passo ? 'on' : ''} />)}
        </div>
      )}

      {passo === -1 && (
        <div className="entra stack grow gap18 pixhub">
          <section className="pixhub-saldo">
            <div className="row" style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <span className="stack" style={{ gap: 6 }}>
                <span className="pixhub-tag"><img src={PIX} alt="" width="14" height="14" />Área Pix</span>
                <span className="muted" style={{ fontSize: 13 }}>Disponível para transferir</span>
                <b className="num">{brl(saldo)}</b>
              </span>
              <Lume mood="dinheiro" size={92} />
            </div>
            <div className="pixhub-mini">
              <span><em>Enviado hoje</em><b>{brl(hoje.saiu)}</b></span>
              <span><em>Recebido hoje</em><b className="pos">{brl(hoje.entrou)}</b></span>
              <span><em>Limite noturno</em><b>R$ 1.000</b></span>
            </div>
          </section>

          <button type="button" className="pixhub-main" onClick={() => { setChave(''); setDest(null); setPasso(0) }}>
            <span className="pixhub-logo"><img src={PIX} alt="" width="30" height="30" /></span>
            <span className="stack" style={{ gap: 2, textAlign: 'left' }}><b>Transferir</b><span>Para chave, contato ou QR Code</span></span>
            <Icon n="prox" size={22} sw={2.4} />
          </button>

          <div className="pixhub-grid">
            {[['Receber', 'Sua chave para cobrar', 'salario', () => setCobrar(true)],
              ['Ler QR Code', 'Aponte a câmera', 'qr', () => setScan(true)],
              ['Copia e cola', 'Cole o código do Pix', 'extrato', colar],
              ['Minhas chaves', '1 chave cadastrada', 'cadeado', () => setCobrar(true)]].map(([t, sub, ic, fn], i) => (
              <button key={t} type="button" className="pixhub-op" style={{ '--i': i }} onClick={fn}>
                <span className="pixhub-ic sm"><Icon n={ic} size={20} sw={2} /></span>
                <b>{t}</b><span>{sub}</span>
              </button>
            ))}
          </div>

          <div className="stack" style={{ gap: 12 }}>
            <h2 className="pixhub-h">Enviar de novo</h2>
            <div className="pixhub-recentes">
              <button type="button" onClick={() => { setChave(''); setDest(null); setPasso(0) }}>
                <span className="avatar novo"><Icon n="mais" size={22} sw={2.4} /></span><span>Novo</span>
              </button>
              {CONTATOS.map((c) => (
                <button key={c.chave} type="button" onClick={() => { setChave(c.chave); setDest(c); setPasso(1) }}>
                  <span className="avatar">{c.ini}</span><span>{c.nome.split(' ')[0]}</span>
                </button>
              ))}
            </div>
          </div>

          {ultimos.length > 0 && (
            <div className="stack" style={{ gap: 6 }}>
              <h2 className="pixhub-h">Últimos Pix</h2>
              <ul className="pixhub-lista">
                {ultimos.map((t) => (
                  <li key={t.id}>
                    <span className="avatar">{t.nome.split(' ').filter(Boolean).slice(0, 2).map((x) => x[0]).join('')}</span>
                    <span className="stack" style={{ gap: 2, minWidth: 0 }}><b>{t.nome}</b><em>{t.info} · {new Date(t.data).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}</em></span>
                    <b className={'num ' + (t.cents > 0 ? 'pos' : '')}>{t.cents > 0 ? '+ ' : '− '}{brl(Math.abs(t.cents))}</b>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <p className="pixhub-dica"><Lume mood="ideia" size={40} /> Segure o botão do Pix na barra de baixo para abrir esses atalhos de qualquer tela.</p>
        </div>
      )}
      {cobrar && createPortal(<Cobrar nome={data.user.nome} fechar={() => setCobrar(false)} />, document.body)}
      {scan && createPortal(<Scanner fechar={() => setScan(false)} />, document.body)}

      {passo === 0 && (
        <div className="entra stack grow gap18">
          <label className="field">Chave Pix
            <input className="input" value={chave} onChange={(e) => { setChave(e.target.value); setDest(null) }} placeholder="CPF, celular, e-mail ou chave aleatória" autoComplete="off" />
            <span className={'hint' + (!k ? '' : tipo ? ' ok' : ' err')}>{!k ? 'Cole ou digite a chave de quem vai receber.' : tipo ? 'Chave reconhecida: ' + tipo : 'Formato não reconhecido. Confira a chave.'}</span>
          </label>
          <div className="stack" style={{ gap: 4 }}>
            <h2 style={{ margin: '0 0 6px', fontSize: 14, fontWeight: 600, color: 'var(--gray)' }}>Recentes</h2>
            {CONTATOS.map((c) => (
              <button key={c.chave} type="button" className="contato" onClick={() => { setChave(c.chave); setDest(c); setPasso(1) }}>
                <span className="avatar">{c.ini}</span>
                <span className="stack" style={{ gap: 2 }}><span style={{ fontSize: 15, fontWeight: 600 }}>{c.nome}</span><span className="muted">{c.chave}</span></span>
              </button>
            ))}
          </div>
          <button type="button" className="btn push" disabled={!tipo} onClick={() => setPasso(1)}>Continuar</button>
        </div>
      )}

      {passo === 1 && (
        <div className="entra stack grow gap18">
          <div className="row gap12 surf" style={{ padding: '12px 14px', borderRadius: 14 }}>
            <span className="avatar" style={{ width: 40, height: 40 }}>{d.ini}</span>
            <span className="stack" style={{ gap: 2 }}><span style={{ fontSize: 15, fontWeight: 600 }}>{d.nome}</span><span className="muted">{d.banco}</span></span>
          </div>
          <label className="field">Valor
            <input className={'input big' + (excede ? ' err' : '')} value={brl(cents)} onChange={(e) => setCents(centsFrom(e.target.value))} inputMode="numeric" aria-describedby="aj" />
            <span id="aj" className={'hint' + (excede ? ' err' : '')}>{excede ? 'Valor maior que o saldo de ' + brl(saldo) + '.' : 'Saldo disponível: ' + brl(saldo)}</span>
          </label>
          <div className="row gap8">
            {[1000, 5000, 10000].map((v) => <button key={v} type="button" className="pill out" onClick={() => setCents(cents + v)}>+ {brl(v).replace(',00', '')}</button>)}
          </div>
          <label className="field">Mensagem (opcional)
            <input className="input" style={{ height: 52 }} value={msg} onChange={(e) => setMsg(e.target.value)} maxLength={60} placeholder="Aparece no comprovante" />
          </label>
          <button type="button" className="btn push" disabled={valorInvalido} onClick={() => setPasso(2)}>Revisar Pix</button>
        </div>
      )}

      {passo === 2 && (
        <div className="entra stack grow gap18">
          <div className="stack" style={{ gap: 4 }}>
            <span className="muted" style={{ fontSize: 14 }}>Você vai enviar</span>
            <span className="num" style={{ fontFamily: 'var(--title)', fontSize: 40, fontWeight: 700 }}>{brl(cents)}</span>
          </div>
          <dl className="dl">
            {[['Para', d.nome], ['Chave', k], ['Instituição', d.banco], ['Quando', 'Agora'], ['Tarifa', 'Sem tarifa'], ...(msg.trim() ? [['Mensagem', msg.trim()]] : [])].map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}
          </dl>
          <p className="muted" style={{ margin: 0, lineHeight: 1.5 }}>Confira o nome antes de confirmar. Depois de enviado, o Pix só volta se quem recebeu devolver.</p>
          <span className="hint err" role="alert">{erro}</span>
          <div className="push stack gap8">
            <button type="button" className="btn" disabled={enviando} onClick={confirmar}>{enviando ? 'Enviando…' : 'Confirmar e enviar'}</button>
            <button type="button" className="link" onClick={() => setPasso(1)}>Alterar valor</button>
          </div>
        </div>
      )}

      {passo === 3 && rec && (
        <div className="entra stack grow gap10" style={{ alignItems: 'center', textAlign: 'center' }}>
          <div className="festa">
            <Lume mood="aprovado" size={112} />
            <Confetti />
            <svg className="selo" width="34" height="34" viewBox="0 0 76 76" aria-hidden="true"><circle cx="38" cy="38" r="38" fill="#2BB3A3" /><path className="risco" d="M24 39l9 9 19-20" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
          <h2 style={{ margin: '6px 0 0', fontFamily: 'var(--title)', fontSize: 24, fontWeight: 700 }}>Pix enviado</h2>
          <span className="num" style={{ fontFamily: 'var(--title)', fontSize: 30, fontWeight: 700 }}>{brl(cents)}</span>
          <span className="muted" style={{ fontSize: 14 }}>para {d.nome}. Rapidinho, né?</span>
          <dl className="dl" style={{ width: '100%', marginTop: 10, textAlign: 'left' }}>
            {[['Data', fmtData(rec.data)], ['De', `${data.user.nome} · Banco Aurora`], ['Saldo após o Pix', brl(rec.saldoApos)], ['ID da transação', rec.id]].map(([a, b]) => <div key={a}><dt style={{ fontSize: 13 }}>{a}</dt><dd className="num" style={{ fontSize: 13 }}>{b}</dd></div>)}
          </dl>
          <div className="push stack gap10" style={{ width: '100%' }}>
            <button type="button" className="btn sec" onClick={() => setComprov(true)}>Compartilhar comprovante</button>
            <Link to="/" className="btn" style={{ color: '#fff' }}>Voltar ao início</Link>
          </div>
          {comprov && <Comprovante info={{ cents, para: d.nome, chave: k, banco: d.banco, de: data.user.nome, data: fmtData(rec.data), id: rec.id }} onFechar={() => setComprov(false)} />}
        </div>
      )}
    </main>
  )
}
