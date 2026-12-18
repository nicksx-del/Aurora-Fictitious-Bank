import { useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { useBank } from '../store.jsx'
import { avisos } from '../avisos.js'
import { diaLabel } from '../format.js'
import Icon from '../icons.jsx'
import Lume from './Lume.jsx'

const KEY = 'aurora.avisos.lidos'
const lidosSalvos = () => { try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] } }

export default function Sino({ className = 'circle glass' }) {
  const { data } = useBank()
  const nav = useNavigate()
  const lista = useMemo(() => avisos(data), [data])
  const [lidos, setLidos] = useState(lidosSalvos)
  const [aberto, setAberto] = useState(false)
  const novos = lista.filter((a) => !lidos.includes(a.id)).length
  const fechar = () => {
    // ao fechar, tudo o que foi visto conta como lido
    const ids = lista.map((a) => a.id)
    setLidos(ids); try { localStorage.setItem(KEY, JSON.stringify(ids)) } catch { /* sem storage */ }
    setAberto(false)
  }
  return (
    <>
      <button type="button" className={className + ' sino'} onClick={() => setAberto(true)} aria-label={novos ? `Notificações, ${novos} novas` : 'Notificações'}>
        <Icon n="sino" />{novos > 0 && <b className="badge">{novos > 9 ? '9+' : novos}</b>}
      </button>
      {aberto && createPortal(
        <div className="pixmenu-fundo escuro" onClick={fechar}>
          <div className="cobrar notifs" role="dialog" aria-modal="true" aria-label="Notificações" onClick={(e) => e.stopPropagation()}>
            <i className="grab" />
            <b style={{ fontSize: 18, alignSelf: 'flex-start' }}>Notificações</b>
            {!lista.length && <><Lume mood="dormindo" size={90} /><span className="muted">Nada de novo por aqui.</span></>}
            <ul>
              {lista.map((a) => (
                <li key={a.id}>
                  <button type="button" className={'notif' + (lidos.includes(a.id) ? '' : ' nao-lido')} onClick={() => { fechar(); nav(a.to) }}>
                    <span className="ic"><Icon n={a.icon} size={18} /></span>
                    <span className="stack" style={{ gap: 2, minWidth: 0 }}><b>{a.titulo}</b><span className="muted">{a.texto}</span></span>
                    {a.data && <span className="muted quando">{diaLabel(a.data).split(',')[0]}</span>}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>, document.body)}
    </>
  )
}
