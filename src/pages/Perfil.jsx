import { useState } from 'react'
import { useBank } from '../store.jsx'
import { useTheme } from '../theme.js'
import Back from '../components/Back.jsx'
import Icon from '../icons.jsx'

const cpfFmt = (d) => d ? `***.${d.slice(3, 6)}.${d.slice(6, 9)}-**` : '—' // mostra só o miolo, como os bancos fazem

export default function Perfil() {
  const { data, logout } = useBank()
  const [tema, alternar] = useTheme()
  const [copiado, setCopiado] = useState('')
  const { user } = data
  // chave e-mail fictícia: a mesma que a tela "Cobrar" usa
  const email = user.nome.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '') + '@aurora.pix'
  const chaves = [...(user.cpf ? [['CPF', cpfFmt(user.cpf), user.cpf]] : []), ['E-mail', email, email]]
  const copiar = async (rot, v) => { try { await navigator.clipboard.writeText(v); setCopiado(rot); setTimeout(() => setCopiado(''), 1500) } catch { /* sem permissão */ } }

  return (
    <main className="page narrow" style={{ gap: 20 }}>
      <header className="row gap12"><Back to="/" label="Voltar ao início" /><h1 className="title sm">Meu perfil</h1></header>
      <section className="stack" style={{ alignItems: 'center', gap: 8 }}>
        <span className="avatar" style={{ width: 84, height: 84, fontSize: 28 }} aria-hidden="true">{user.nome.slice(0, 2).toUpperCase()}</span>
        <b style={{ fontSize: 20 }}>{user.nome}</b>
        <span className="muted" style={{ fontSize: 14 }}>Banco Aurora · conta digital</span>
      </section>

      <h2 className="sec">Dados da conta</h2>
      <dl className="dl">
        {[['Agência', user.agencia], ['Conta', user.conta], ['CPF', cpfFmt(user.cpf)], ['Banco', '000 · Aurora (fictício)']].map(([k, v]) => <div key={k}><dt>{k}</dt><dd className="num">{v}</dd></div>)}
      </dl>

      <h2 className="sec">Minhas chaves Pix</h2>
      <dl className="dl">
        {chaves.map(([k, v, bruto]) => (
          <div key={k}><dt>{k}</dt><dd><button type="button" className="link" onClick={() => copiar(k, bruto)} aria-label={`Copiar chave ${k}`}>{copiado === k ? 'Copiado!' : v}</button></dd></div>
        ))}
      </dl>

      <h2 className="sec">Preferências</h2>
      <dl className="dl">
        <div><dt>Tema</dt><dd><button type="button" className="link" onClick={alternar}><Icon n={tema === 'dark' ? 'lua' : 'sol'} size={16} /> {tema === 'dark' ? 'Escuro' : 'Claro'}</button></dd></div>
      </dl>

      <button type="button" className="btn sec push" onClick={logout}><Icon n="sair" size={18} /> Sair da conta</button>
      <p className="muted" style={{ fontSize: 12, textAlign: 'center', margin: 0 }}>Projeto de portfólio. Banco fictício, sem dinheiro real.</p>
    </main>
  )
}
