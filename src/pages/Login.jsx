import { useState } from 'react'
import { useBank } from '../store.jsx'
import { cpfMask } from '../format.js'
import { LOGO } from '../asset.js'
import Icon from '../icons.jsx'
import Lume, { Confetti, Estrelas } from '../components/Lume.jsx'

// o que a capivara faz e fala em cada momento do login
const FALAS = {
  oi: ['smug', 'Oi! Eu sou a Lume. Bora entrar?'],
  cpf: ['analista', 'Deixa eu conferir esse CPF…'],
  cpfok: ['aprovado', 'CPF certinho. Agora a senha.'],
  senha: ['olhos', 'Prometo não espiar a senha.'],
  bio: ['detetive', 'Encosta o dedo… escaneando.'],
  erro: ['susto', 'Opa, algo não bateu. Tenta de novo?'],
  ok: ['festa', 'Bem-vindo de volta!'],
}
const espera = (ms) => new Promise((r) => setTimeout(r, ms))
// "lembrar de mim" guarda só o CPF; senha fica com o gerenciador de senhas do aparelho (autocomplete)
const CPF_KEY = 'aurora.cpf'
const cpfSalvo = () => { try { return localStorage.getItem(CPF_KEY) || '' } catch { return '' } }

// uma onda grande de aurora: o caminho se repete a cada 200px e desliza em loop, sem emenda
const ONDA = 'M0 160 ' + Array.from({ length: 6 }, (_, i) => `C ${i * 400 + 100} 20, ${i * 400 + 300} 300, ${i * 400 + 400} 160`).join(' ')
function Ondas() {
  return (
    <div className="lg-ondas" aria-hidden="true">
      <svg viewBox="0 0 2400 320" preserveAspectRatio="none">
        <path d={ONDA} fill="none" stroke="var(--lime)" strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  )
}

function CriarConta({ fechar }) {
  const { register } = useBank()
  const [f, setF] = useState({ nome: '', cpf: '', senha: '', conf: '' })
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const campo = (k) => (e) => setF({ ...f, [k]: k === 'cpf' ? cpfMask(e.target.value) : e.target.value })
  const criar = async (e) => {
    e.preventDefault(); setErro('')
    // regra do formulário; o servidor confere de novo
    if (f.nome.trim().length < 2) return setErro('Digite seu nome.')
    if (f.cpf.replace(/\D/g, '').length !== 11) return setErro('Digite os 11 números do CPF.')
    if (f.senha.length < 4) return setErro('A senha precisa ter pelo menos 4 caracteres.')
    if (f.senha !== f.conf) return setErro('As senhas não são iguais.')
    setEnviando(true)
    try { await register({ nome: f.nome.trim(), cpf: f.cpf, senha: f.senha }) } catch (err) { setErro(err.message); setEnviando(false) }
  }
  return (
    <div className="pixmenu-fundo escuro" onClick={fechar}>
      <form className="cobrar" role="dialog" aria-modal="true" aria-label="Criar conta" onClick={(e) => e.stopPropagation()} onSubmit={criar} noValidate>
        <i className="grab" />
        <Lume mood="festa" size={90} className="centro-capi" />
        <b style={{ fontSize: 18 }}>Abra sua conta</b>
        <input className="input" aria-label="Nome" placeholder="Nome" autoComplete="name" value={f.nome} onChange={campo('nome')} autoFocus />
        <input className="input" aria-label="CPF" placeholder="CPF" inputMode="numeric" autoComplete="username" value={f.cpf} onChange={campo('cpf')} />
        <input className="input" aria-label="Senha" placeholder="Senha" type="password" autoComplete="new-password" value={f.senha} onChange={campo('senha')} />
        <input className="input" aria-label="Confirmar senha" placeholder="Confirmar senha" type="password" autoComplete="new-password" value={f.conf} onChange={campo('conf')} />
        <span className="hint err" role="alert">{erro}</span>
        <button type="submit" className="btn" disabled={enviando}>{enviando ? 'Criando…' : 'Criar conta'}</button>
        <button type="button" className="link" onClick={fechar}>Já tenho conta</button>
      </form>
    </div>
  )
}

export default function Login() {
  const { login } = useBank()
  const [cpf, setCpf] = useState(cpfSalvo)
  const [lembrar, setLembrar] = useState(() => !!cpfSalvo())
  const [esqueci, setEsqueci] = useState(false)
  const [criando, setCriando] = useState(false)
  const [senha, setSenha] = useState('')
  const [ver, setVer] = useState(false)
  const [caps, setCaps] = useState(false)
  const [foco, setFoco] = useState(null)
  const [fase, setFase] = useState('') // '' | 'bio' | 'erro' | 'ok'
  const [erro, setErro] = useState('')
  const cpfOk = cpf.replace(/\D/g, '').length === 11

  const estado = fase || (foco === 'senha' ? 'senha' : foco === 'cpf' ? (cpfOk ? 'cpfok' : 'cpf') : 'oi')
  const [mood, fala] = FALAS[estado]

  const entrar = async (e, c = cpf, s = senha) => {
    e?.preventDefault()
    setErro('')
    const falha = (msg) => { setErro(msg); setFase('erro'); navigator.vibrate?.([60, 40, 60]); setTimeout(() => setFase(''), 2200) }
    // regra do formulário antes de comemorar; a conferência de verdade é do servidor
    if (c.replace(/\D/g, '').length !== 11) return falha('Digite os 11 números do CPF.')
    if (s.length < 4) return falha('A senha precisa ter pelo menos 4 caracteres.')
    try {
      setFase('ok'); navigator.vibrate?.([15, 30, 15])
      await espera(900) // tempo da comemoração antes de trocar de tela
      try { lembrar ? localStorage.setItem(CPF_KEY, c) : localStorage.removeItem(CPF_KEY) } catch { /* sem storage */ }
      await login({ cpf: c, senha: s })
    } catch (err) { falha(err.message) }
  }
  const biometria = async () => {
    if (fase) return
    setFase('bio'); navigator.vibrate?.(10)
    await espera(1300) // shortcut: biometria simulada; com app nativo usar WebAuthn
    setCpf('123.456.789-09'); setSenha('1234')
    entrar(null, '123.456.789-09', '1234')
  }

  return (
    <div className="login v2">
      <aside className="brand" aria-hidden="true">
        <img src={LOGO} alt="" />
        <div><h2>Um novo começo para o seu dinheiro.</h2><p>Pix, cartões e cofrinhos num só lugar. Projeto de portfólio: banco fictício, sem dinheiro real.</p></div>
        <div className="lumefala"><Lume mood="smug" size={170} /><p>Oi, eu sou a Lume. Cuido do seu dinheiro como se fosse meu. Como é fictício, fica fácil.</p></div>
        <Estrelas />
      </aside>
      <form className={'page surge lg-form' + (fase === 'erro' ? ' treme' : '')} onSubmit={entrar} noValidate>
        <div className="lg-palco" aria-hidden="true">
          <Ondas />
          <div className={'lg-capi ' + estado}>
            <Lume key={mood} mood={mood} size={150} />
            {fase === 'ok' && <Confetti n={30} />}
          </div>
          <p key={estado} className="lg-fala">{fala}</p>
        </div>
        <img className="logo brandlogo" src={LOGO} alt="Aurora" />

        <label className={'fl' + (cpf ? ' cheio' : '')}>
          <input className="input" inputMode="numeric" autoComplete="username" value={cpf} placeholder=" "
            onFocus={() => setFoco('cpf')} onBlur={() => setFoco(null)} onChange={(e) => setCpf(cpfMask(e.target.value))} />
          <span className="fl-rot">CPF</span>
          {cpfOk && <i className="fl-ok" aria-label="CPF completo">✓</i>}
        </label>
        <label className={'fl' + (senha ? ' cheio' : '')}>
          <input className={'input' + (erro ? ' err' : '')} type={ver ? 'text' : 'password'} autoComplete="current-password" value={senha} placeholder=" "
            onFocus={() => setFoco('senha')} onBlur={() => { setFoco(null); setCaps(false) }} onChange={(e) => setSenha(e.target.value)}
            onKeyUp={(e) => setCaps(e.getModifierState?.('CapsLock'))} aria-describedby="erro-login" />
          <span className="fl-rot">Senha</span>
          <button type="button" className="fl-olho" onClick={() => setVer(!ver)} aria-label={ver ? 'Esconder senha' : 'Mostrar senha'} aria-pressed={ver}><Icon n="olho" size={18} />{!ver && <i />}</button>
        </label>
        {caps && <span className="hint" style={{ color: '#FB923C', marginTop: -10 }}>Caps Lock ligado</span>}
        <span id="erro-login" className="hint err" role="alert" style={{ marginTop: -10 }}>{erro}</span>

        <div className="row lg-opcoes">
          <label className="lg-lembrar"><input type="checkbox" checked={lembrar} onChange={(e) => setLembrar(e.target.checked)} /><i aria-hidden="true" />Lembrar de mim</label>
          <button type="button" className="link" onClick={() => setEsqueci(true)}>Esqueci a senha</button>
        </div>

        <button type="submit" className="btn" disabled={!!fase}>{fase === 'ok' ? 'Entrando…' : 'Entrar'}</button>
        <div className="lg-ou"><span>ou entre com</span></div>
        <div className="lg-outros">
        <button type="button" className={'btn sec lg-bio' + (fase === 'bio' ? ' lendo' : '')} onClick={biometria} disabled={!!fase && fase !== 'bio'}>
          <span className="lg-dig"><Icon n="digital" size={22} /><i /></span>{fase === 'bio' ? 'Lendo digital…' : 'Biometria'}
        </button>
        <button type="button" className="btn sec lg-google" disabled={!!fase} onClick={() => entrar(null, '123.456.789-09', '1234')}>
          <img className="lg-g" src={import.meta.env.BASE_URL + 'google-g.png'} alt="" width="22" height="22" />Google
        </button>
        </div>
        <p style={{ textAlign: 'center', margin: 0 }}>Não tem conta? <button type="button" className="link" onClick={() => setCriando(true)} disabled={!!fase}>Criar conta</button></p>
        <p className="muted" style={{ textAlign: 'center', margin: 0, fontSize: 12.5 }}>
          Projeto de portfólio. Banco fictício, sem dinheiro real. Use qualquer CPF com 11 dígitos e senha com 4+ caracteres.
        </p>
      </form>
      {criando && <CriarConta fechar={() => setCriando(false)} />}
      {esqueci && (
        <div className="pixmenu-fundo escuro" onClick={() => setEsqueci(false)}>
          <div className="cobrar" role="dialog" aria-modal="true" aria-label="Recuperar senha" onClick={(e) => e.stopPropagation()}>
            <i className="grab" />
            <Lume mood="chave" size={90} className="centro-capi" />
            <b style={{ fontSize: 18 }}>Esqueceu a senha?</b>
            <span className="muted" style={{ fontSize: 14 }}>Num banco de verdade, a gente mandaria um código por SMS ou e-mail para criar uma senha nova. Aqui é fictício: use qualquer senha com 4 ou mais caracteres.</span>
            <button type="button" className="btn" onClick={() => setEsqueci(false)}>Entendi</button>
          </div>
        </div>
      )}
    </div>
  )
}
