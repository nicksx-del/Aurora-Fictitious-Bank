import { NavLink } from 'react-router-dom'
import { useBank } from '../store.jsx'
import { LOGO } from '../asset.js'
import Icon from '../icons.jsx'
import ThemeToggle from './ThemeToggle.jsx'

const ITENS = [['/', 'Início', 'casa'], ['/extrato', 'Extrato', 'extrato'], ['/pix', 'Pix', 'pix'], ['/cartoes', 'Cartões', 'cartao'], ['/cofrinhos', 'Cofrinhos', 'cofre'], ['/gastos', 'Gastos', 'gastos'], ['/investimentos', 'Investimentos', 'invest']]

// só aparece em tela larga (CSS)
export default function Sidebar() {
  const { data, logout } = useBank()
  return (
    <aside className="side">
      <img className="logo brandlogo" src={LOGO} alt="Aurora" />
      <nav aria-label="Navegação principal">
        {ITENS.map(([to, l, ic]) => <NavLink key={to} to={to} end><Icon n={ic} size={20} />{l}</NavLink>)}
      </nav>
      <div className="rod">
        <NavLink to="/perfil" className="eu" aria-label="Meu perfil"><span className="avatar" aria-hidden="true">{data.user.nome.slice(0, 2).toUpperCase()}</span><span className="stack"><b>{data.user.nome}</b><span className="muted" style={{ fontSize: 12 }}>Conta {data.user.conta}</span></span></NavLink>
        <div className="acoesrod">
          <ThemeToggle className="" label />
          <button type="button" onClick={logout}><Icon n="sair" size={18} />Sair</button>
        </div>
      </div>
    </aside>
  )
}
