// Cliente HTTP do Banco Aurora. Aqui NÃO há regra de negócio: só chama o servidor.
// Contrato dos endpoints: BACKEND.md. Valores sempre em centavos (inteiros).
// Sem VITE_API_URL (.env), usa o servidor falso de src/mock para o front rodar sozinho.
import * as mock from './mock/fakeServer.js'

const BASE = import.meta.env?.VITE_API_URL?.replace(/\/$/, '')

export class ApiError extends Error {
  constructor(code, message) { super(message); this.code = code }
}

const tok = {
  get: () => { try { return sessionStorage.getItem('aurora.token') } catch { return null } },
  set: (v) => { try { sessionStorage.setItem('aurora.token', v) } catch { /* noop */ } },
  del: () => { try { sessionStorage.removeItem('aurora.token') } catch { /* noop */ } },
}

async function req(path, { method = 'GET', body } = {}) {
  let res
  try {
    res = await fetch(BASE + path, {
      method,
      headers: { 'Content-Type': 'application/json', ...(tok.get() ? { Authorization: 'Bearer ' + tok.get() } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError('NETWORK', 'Sem conexão com o servidor.')
  }
  const json = await res.json().catch(() => ({}))
  if (!res.ok) {
    if (res.status === 401) tok.del()
    throw new ApiError(json.code || 'ERROR', json.message || 'Algo deu errado. Tente de novo.')
  }
  return json
}

const real = {
  isLogged: () => !!tok.get(),
  logout: () => tok.del(),
  login: async (creds) => { const r = await req('/login', { method: 'POST', body: creds }); tok.set(r.token); return r },
  register: async (b) => { const r = await req('/register', { method: 'POST', body: b }); tok.set(r.token); return r },
  getAccount: () => req('/me'),
  getStatement: () => req('/statement'),
  getSpending: (mes) => req('/spending?mes=' + encodeURIComponent(mes)),
  pixTransfer: (b) => req('/pix', { method: 'POST', body: b }),
  payBoleto: (b) => req('/boleto', { method: 'POST', body: b }),
  rechargePhone: (b) => req('/recharge', { method: 'POST', body: b }),
  getMarket: () => req('/market'),
  getInvestments: () => req('/investments'),
  tradeAsset: (b) => req('/investments/trade', { method: 'POST', body: b }),
  listCofrinhos: () => req('/savings'),
  createCofrinho: (b) => req('/savings', { method: 'POST', body: b }),
  moveCofrinho: (id, delta) => req(`/savings/${id}/move`, { method: 'POST', body: { delta } }),
  listCards: () => req('/cards'),
  createCard: (b) => req('/cards', { method: 'POST', body: b }),
  setCardBlocked: (id, bloq, motivo) => req(`/cards/${id}/block`, { method: 'POST', body: { bloq, motivo } }),
}

const impl = BASE ? real : mock
export const isLogged = (...a) => impl.isLogged(...a)
export const logout = (...a) => impl.logout(...a)
export const login = (...a) => impl.login(...a)
export const register = (...a) => impl.register(...a)
export const getAccount = (...a) => impl.getAccount(...a)
export const getStatement = (...a) => impl.getStatement(...a)
export const getSpending = (...a) => impl.getSpending(...a)
export const pixTransfer = (...a) => impl.pixTransfer(...a)
export const payBoleto = (...a) => impl.payBoleto(...a)
export const rechargePhone = (...a) => impl.rechargePhone(...a)
export const getMarket = (...a) => impl.getMarket(...a)
export const getInvestments = (...a) => impl.getInvestments(...a)
export const tradeAsset = (...a) => impl.tradeAsset(...a)
export const listCofrinhos = (...a) => impl.listCofrinhos(...a)
export const createCofrinho = (...a) => impl.createCofrinho(...a)
export const moveCofrinho = (...a) => impl.moveCofrinho(...a)
export const listCards = (...a) => impl.listCards(...a)
export const createCard = (...a) => impl.createCard(...a)
export const setCardBlocked = (...a) => impl.setCardBlocked(...a)
