import { useTheme } from '../theme.js'
import Icon from '../icons.jsx'

export default function ThemeToggle({ className = 'themebtn', label = false }) {
  const [t, alternar] = useTheme()
  return (
    <button type="button" className={className} onClick={alternar} aria-label={t === 'dark' ? 'Usar tema claro' : 'Usar tema escuro'}>
      <Icon n={t === 'dark' ? 'sol' : 'lua'} />{label && (t === 'dark' ? 'Claro' : 'Escuro')}
    </button>
  )
}
