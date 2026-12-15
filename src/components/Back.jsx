import { useLocation, useNavigate } from 'react-router-dom'
import Icon from '../icons.jsx'

// sem onClick: volta para a tela anterior; se a pessoa abriu direto aqui, vai para `to`
export default function Back({ to = '/', onClick, label = 'Voltar' }) {
  const nav = useNavigate()
  const { key } = useLocation()
  const voltar = onClick || (() => (key === 'default' ? nav(to) : nav(-1)))
  return <button type="button" className="circle" onClick={voltar} aria-label={label}><Icon n="voltar" /></button>
}
