import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import * as api from './api.js'

const Ctx = createContext(null)
export const useBank = () => useContext(Ctx)

export function BankProvider({ children }) {
  const [logged, setLogged] = useState(api.isLogged())
  const [data, setData] = useState(null)
  const [ocultar, setOcultar] = useState(false)
  const [loadError, setLoadError] = useState('')

  const refresh = useCallback(async () => {
    const [acc, tx, cofrinhos, cartoes] = await Promise.all([api.getAccount(), api.getStatement(), api.listCofrinhos(), api.listCards()])
    setData({ user: acc.user, saldo: acc.saldo, tx, cofrinhos, cartoes })
  }, [])

  const carregar = useCallback(() => {
    setLoadError('')
    refresh().catch((e) => { if (e.code === 'UNAUTHENTICATED') { api.logout(); setLogged(false) } else setLoadError(e.message) })
  }, [refresh])

  useEffect(() => { if (logged && !data) carregar() }, [logged, data, carregar])

  const login = async (creds) => { await api.login(creds); await refresh(); setLogged(true) }
  const register = async (b) => { await api.register(b); await refresh(); setLogged(true) }
  const logout = () => { api.logout(); setData(null); setLogged(false) }
  // executa uma escrita na API e recarrega o estado; devolve o resultado
  const run = async (fn) => { const r = await fn(); await refresh(); return r }

  return <Ctx.Provider value={{ logged, data, loadError, carregar, ocultar, setOcultar, login, register, logout, run }}>{children}</Ctx.Provider>
}
