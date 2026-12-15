import { useEffect, useMemo, useState } from 'react'
import { useBank } from '../store.jsx'
import { signed, brl, diaLabel, diaChave, monthKeyOf, mesNome } from '../format.js'
import Icon from '../icons.jsx'
import Lume from '../components/Lume.jsx'
import { vistos } from '../components/TabBar.jsx'

const FILTROS = [['tudo', 'Tudo'], ['entrada', 'Entradas'], ['saida', 'Saídas']]

export default function Extrato() {
  const { data } = useBank()
  const [f, setF] = useState('tudo')
  const [busca, setBusca] = useState('')
  const [aberto, setAberto] = useState(null)
  useEffect(() => { vistos.set(data.tx.length) }, [data.tx.length])
  const meses = useMemo(() => [...new Set(data.tx.map((x) => monthKeyOf(new Date(x.data))))].sort().reverse(), [data.tx])
  const [mes, setMes] = useState(null)
  const m = mes || meses[0]
  const q = busca.trim().toLowerCase()

  const doMes = useMemo(() => data.tx.filter((x) => monthKeyOf(new Date(x.data)) === m), [data.tx, m])
  const ent = doMes.reduce((s, x) => s + (x.cents > 0 ? x.cents : 0), 0)
  const sai = doMes.reduce((s, x) => s + (x.cents < 0 ? -x.cents : 0), 0)

  const lista = useMemo(() => doMes.filter((x) =>
    (f === 'entrada' ? x.cents > 0 : f === 'saida' ? x.cents < 0 : true) && (!q || x.nome.toLowerCase().includes(q))), [doMes, f, q])
  const grupos = useMemo(() => {
    const por = new Map()
    for (const x of lista) {
      const k = diaChave(x.data)
      if (!por.has(k)) por.set(k, { dia: diaLabel(x.data), itens: [], soma: 0 })
      const g = por.get(k); g.itens.push(x); g.soma += x.cents
    }
    return [...por.values()]
  }, [lista])

  const csv = () => {
    const linhas = [['data', 'nome', 'tipo', 'valor'], ...lista.map((x) => [x.data.slice(0, 16).replace('T', ' '), x.nome, x.info, (x.cents / 100).toFixed(2)])]
    const txt = linhas.map((l) => l.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\n')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob(['\ufeff' + txt], { type: 'text/csv;charset=utf-8' }))
    a.download = `extrato-aurora-${m}.csv`; a.click(); URL.revokeObjectURL(a.href)
  }

  return (
    <main className="page has-tabs narrow" style={{ gap: 16 }}>
      <header className="row" style={{ justifyContent: 'space-between' }}>
        <h1 className="title">Extrato</h1>
        <button type="button" className="pill out" onClick={csv} disabled={!lista.length}>Exportar CSV</button>
      </header>

      {meses.length > 1 && (
        <div role="group" aria-label="Mês" className="row gap8 scrollx">
          {meses.map((k) => <button key={k} type="button" className="pill cap" aria-pressed={k === m} onClick={() => { setMes(k); setAberto(null) }}>{mesNome(k)}</button>)}
        </div>
      )}

      <div className="resumo">
        <div><em>Entradas</em><b className="in">{brl(ent)}</b></div>
        <div><em>Saídas</em><b>{brl(sai)}</b></div>
        <div><em>{ent >= sai ? 'Sobrou' : 'Faltou'}</em><b className={ent >= sai ? 'in' : ''}>{brl(Math.abs(ent - sai))}</b></div>
      </div>

      <label className="search">
        <Icon n="lupa" />
        <input type="search" className="input" aria-label="Buscar no extrato" placeholder="Buscar por nome" value={busca} onChange={(e) => setBusca(e.target.value)} />
      </label>
      <div role="group" aria-label="Filtro" className="row gap8">
        {FILTROS.map(([id, l]) => <button key={id} type="button" className="pill" aria-pressed={f === id} onClick={() => setF(id)}>{l}</button>)}
      </div>

      {grupos.map((g) => (
        <section key={g.dia} className="sheet dia">
          <div className="row" style={{ justifyContent: 'space-between', paddingBottom: 6 }}>
            <span className="cap" style={{ fontWeight: 600, fontSize: 14 }}>{g.dia}</span>
            <span className="num" style={{ fontSize: 13, color: 'var(--gray)' }}>{signed(g.soma)}</span>
          </div>
          {g.itens.map((x) => (
            <div key={x.id} className="sep">
              <button type="button" className="item txbtn" aria-expanded={aberto === x.id} onClick={() => setAberto(aberto === x.id ? null : x.id)}>
                <span className={'ico' + (x.cents > 0 ? ' in' : '')}><Icon n={x.icon} size={18} /></span>
                <span className="stack grow" style={{ gap: 2, textAlign: 'left' }}><span className="nm">{x.nome}</span><span className="muted">{x.info}</span></span>
                <span className={'val' + (x.cents > 0 ? ' in' : '')}>{signed(x.cents)}</span>
              </button>
              {aberto === x.id && (
                <dl className="det">
                  <dt>Data</dt><dd>{new Date(x.data).toLocaleString('pt-BR', { dateStyle: 'long', timeStyle: 'short' })}</dd>
                  <dt>Tipo</dt><dd>{x.info}</dd>
                  {x.chave && <><dt>Chave</dt><dd>{x.chave}</dd></>}
                  {x.banco && <><dt>Banco</dt><dd>{x.banco}</dd></>}
                  {x.msg && <><dt>Mensagem</dt><dd>{x.msg}</dd></>}
                  <dt>ID</dt><dd>{x.id}</dd>
                </dl>
              )}
            </div>
          ))}
        </section>
      ))}
      {!grupos.length && <div className="vazio"><Lume mood="confusa" size={96} /><p className="muted">{busca ? `Não achei "${busca}". Confere a grafia?` : 'Nada por aqui nesse filtro ainda.'}</p></div>}
    </main>
  )
}
