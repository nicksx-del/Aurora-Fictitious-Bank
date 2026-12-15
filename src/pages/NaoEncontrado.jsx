import { Link, useLocation } from 'react-router-dom'

export default function NaoEncontrado() {
  const { pathname } = useLocation()
  return (
    <main className="nf">
      <img className="nf-img" src={import.meta.env.BASE_URL + 'capi/404.webp'} alt="404 com a capivara confusa" />
      <span className="nf-tag">Erro 404</span>
      <h1>Essa página não existe</h1>
      <p>A Lume procurou <code>{pathname}</code> em todo canto e não encontrou nada por aqui.</p>
      <Link className="btn" to="/" replace>Voltar para o início</Link>
    </main>
  )
}
