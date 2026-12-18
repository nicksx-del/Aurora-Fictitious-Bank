// SERVIDOR FALSO (temporário). Só existe para o front rodar sem back-end.
// TUDO o que está aqui (regras, saldo, validações, dados) é trabalho do back-end real: ver BACKEND.md.
// Usado apenas quando VITE_API_URL não está definida.

import { lerBoleto } from '../boleto.js'
import { ATIVOS, ativo, preco, variacaoDia, serie } from '../mercado.js'

const KEY = 'aurora.db.v2' // v2: seis meses de histórico
const mem = {}
const store = {
  get: (k) => { try { return localStorage.getItem(k) } catch { return mem[k] ?? null } },
  set: (k, v) => { try { localStorage.setItem(k, v) } catch { mem[k] = v } },
  del: (k) => { try { localStorage.removeItem(k) } catch { delete mem[k] } },
}
const session = {
  get: () => { try { return sessionStorage.getItem('aurora.token') } catch { return mem.token ?? null } },
  set: (v) => { try { sessionStorage.setItem('aurora.token', v) } catch { mem.token = v } },
  del: () => { try { sessionStorage.removeItem('aurora.token') } catch { delete mem.token } },
}

export class ApiError extends Error {
  constructor(code, message) { super(message); this.code = code }
}

let latency = 180
export const setLatency = (ms) => { latency = ms }
const wait = () => new Promise((r) => setTimeout(r, latency))

const pad = (n) => String(n).padStart(2, '0')
// data local sem fuso (YYYY-MM-DDTHH:mm:ss): mês e dia batem com o que o usuário vê
const stamp = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
export const monthKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`

function seed(now = new Date()) {
  const y = now.getFullYear(), m = now.getMonth(), today = now.getDate()
  const at = (back, day, h = 10) => {
    const dt = back === 0 ? new Date(y, m, Math.min(day, today), h) : new Date(y, m - back, day, h)
    return stamp(dt)
  }
  let n = 0
  const t = (data, nome, info, cents, cat, icon) => ({ id: 't' + ++n, data, nome, info, cents, cat, icon })
  const tx = [
    t(at(5, 5), 'Salário fictício', 'Depósito', 200000, null, 'salario'),
    t(at(5, 7), 'Mercado Central', 'Débito', -38000, 'Mercado', 'mercado'),
    t(at(5, 12), 'Academia Ponto Fit', 'Pix enviado', -9990, 'Academia', 'saude'),
    t(at(5, 16), 'Transporte', 'Débito', -16000, 'Transporte', 'carro'),
    t(at(5, 20), 'Cinema e jantar', 'Crédito', -21000, 'Lazer', 'comida'),
    t(at(5, 25), 'Diversos', 'Débito', -5000, 'Outros', 'outros'),
    t(at(4, 5), 'Salário fictício', 'Depósito', 200000, null, 'salario'),
    t(at(4, 7), 'Mercado Central', 'Débito', -45000, 'Mercado', 'mercado'),
    t(at(4, 12), 'Academia Ponto Fit', 'Pix enviado', -9990, 'Academia', 'saude'),
    t(at(4, 16), 'Transporte', 'Débito', -20000, 'Transporte', 'carro'),
    t(at(4, 20), 'Cinema e jantar', 'Crédito', -30000, 'Lazer', 'comida'),
    t(at(4, 25), 'Diversos', 'Débito', -9000, 'Outros', 'outros'),
    t(at(3, 5), 'Salário fictício', 'Depósito', 200000, null, 'salario'),
    t(at(3, 7), 'Mercado Central', 'Débito', -36000, 'Mercado', 'mercado'),
    t(at(3, 12), 'Academia Ponto Fit', 'Pix enviado', -9990, 'Academia', 'saude'),
    t(at(3, 16), 'Transporte', 'Débito', -15000, 'Transporte', 'carro'),
    t(at(3, 20), 'Cinema e jantar', 'Crédito', -18000, 'Lazer', 'comida'),
    t(at(3, 25), 'Diversos', 'Débito', -4000, 'Outros', 'outros'),
    t(at(2, 5), 'Salário fictício', 'Depósito', 200000, null, 'salario'),
    t(at(2, 7), 'Mercado Central', 'Débito', -52000, 'Mercado', 'mercado'),
    t(at(2, 12), 'Academia Ponto Fit', 'Pix enviado', -9990, 'Academia', 'saude'),
    t(at(2, 16), 'Transporte', 'Débito', -22000, 'Transporte', 'carro'),
    t(at(2, 20), 'Cinema e jantar', 'Crédito', -34000, 'Lazer', 'comida'),
    t(at(2, 25), 'Diversos', 'Débito', -12000, 'Outros', 'outros'),
    t(at(1, 1), 'Depósito inicial', 'Depósito', 150000, null, 'salario'),
    t(at(1, 5), 'Salário fictício', 'Depósito', 200000, null, 'salario'),
    t(at(1, 8), 'Mercado Central', 'Débito', -41000, 'Mercado', 'mercado'),
    t(at(1, 12), 'Academia Ponto Fit', 'Pix enviado', -9990, 'Academia', 'saude'),
    t(at(1, 15), 'Cinema e jantar', 'Crédito', -26000, 'Lazer', 'comida'),
    t(at(1, 18), 'Transporte', 'Débito', -18000, 'Transporte', 'carro'),
    t(at(1, 22), 'Diversos', 'Débito', -7500, 'Outros', 'outros'),
    t(at(0, 3), 'Mercado Central', 'Débito', -32000, 'Mercado', 'mercado'),
    t(at(0, 5), 'Salário fictício', 'Depósito', 200000, null, 'salario'),
    t(at(0, 9), 'Lanchonete da Praça', 'Crédito', -10000, 'Lazer', 'comida'),
    t(at(0, 10), 'Transporte', 'Débito', -14000, 'Transporte', 'carro'),
    t(at(0, 12), 'Academia Ponto Fit', 'Pix enviado', -9990, 'Academia', 'saude'),
    t(at(0, 13), 'Lucas Martins', 'Pix recebido', 15000, null, 'pix'),
    t(at(0, 14), 'Mercado Central', 'Débito', -8740, 'Mercado', 'mercado'),
    t(at(0, 14, 12), 'Diversos', 'Débito', -6000, 'Outros', 'outros'),
  ]
  return {
    user: { nome: 'Nicolas', cpf: '', agencia: '0001', conta: '482117-3' },
    seq: 123,
    tx,
    cofrinhos: [
      { id: 'c1', nome: 'Carteira de motorista', alvo: 250000, guardado: 80000, mes: 20000 },
      { id: 'c2', nome: 'Viagem', alvo: 300000, guardado: 35000, mes: 15000 },
      { id: 'c3', nome: 'Reserva de emergência', alvo: 100000, guardado: 12000, mes: 10000 },
    ],
    cartoes: [
      { id: 'k1', estilo: 'prisma', nome: 'PRISMA', tipo: 'Físico', final: '2094', val: '03/30', cvv: '857', bloq: false, cancelado: false },
      { id: 'k2', estilo: 'black', nome: 'BLACK', tipo: 'Físico', final: '7733', val: '08/31', cvv: '412', bloq: false, cancelado: false },
    ],
  }
}

const load = () => {
  const raw = store.get(KEY)
  if (raw) { try { return JSON.parse(raw) } catch { /* recria */ } }
  const db = seed(); store.set(KEY, JSON.stringify(db)); return db
}
const save = (db) => store.set(KEY, JSON.stringify(db))
const saldoDe = (db) => db.tx.reduce((a, x) => a + x.cents, 0)
const auth = () => { if (!session.get()) throw new ApiError('UNAUTHENTICATED', 'Sessão expirada. Entre novamente.') }
const id = () => Math.random().toString(36).slice(2, 8)

// ---------- auth ----------
export const isLogged = () => !!session.get()

export async function login({ cpf, senha }) {
  await wait()
  const d = String(cpf).replace(/\D/g, '')
  if (d.length !== 11 || String(senha).length < 4)
    throw new ApiError('INVALID_CREDENTIALS', 'CPF ou senha incorretos.')
  session.set('fake-token')
  const db = load(); db.user.cpf = d; save(db)
  return { token: 'fake-token', user: db.user }
}
// conta nova: dados de demonstração com o nome e CPF da pessoa
export async function register({ nome, cpf, senha }) {
  await wait()
  const n = String(nome ?? '').trim(), d = String(cpf ?? '').replace(/\D/g, '')
  if (n.length < 2) throw new ApiError('INVALID_NAME', 'Digite seu nome.')
  if (d.length !== 11) throw new ApiError('INVALID_CPF', 'Digite os 11 números do CPF.')
  if (String(senha ?? '').length < 4) throw new ApiError('WEAK_PASSWORD', 'A senha precisa ter pelo menos 4 caracteres.')
  const db = seed()
  db.user = { ...db.user, nome: n, cpf: d, conta: String(100000 + Math.floor(Math.random() * 900000)) + '-' + Math.floor(Math.random() * 10) }
  save(db); session.set('fake-token')
  return { token: 'fake-token', user: db.user }
}
export const logout = () => session.del()
export const resetDemo = () => { store.del(KEY) }

// ---------- conta ----------
export async function getAccount() {
  await wait(); auth()
  const db = load()
  return { user: db.user, saldo: saldoDe(db) }
}

export async function getStatement() {
  await wait(); auth()
  return [...load().tx].sort((a, b) => b.data.localeCompare(a.data))
}

export async function getSpending(mes) {
  await wait(); auth()
  const por = {}
  for (const x of load().tx) {
    if (x.cents < 0 && x.cat && x.data.slice(0, 7) === mes) por[x.cat] = (por[x.cat] || 0) - x.cents
  }
  return Object.entries(por).map(([cat, cents]) => ({ cat, cents })).sort((a, b) => b.cents - a.cents)
}

export async function pixTransfer({ chave, nome, banco, cents, msg = '', cat = 'Outros' }) {
  await wait(); auth()
  if (!Number.isInteger(cents) || cents <= 0) throw new ApiError('INVALID_AMOUNT', 'Informe um valor maior que zero.')
  const db = load()
  const saldo = saldoDe(db)
  if (cents > saldo) throw new ApiError('INSUFFICIENT_FUNDS', 'Saldo insuficiente para este Pix.')
  const data = stamp(new Date())
  db.seq += 1
  db.tx.push({ id: 't' + id(), data, nome, info: 'Pix enviado', cents: -cents, cat, icon: 'pix', chave, banco, msg })
  save(db)
  return { id: `E-AUR-${new Date().getFullYear()}-${String(db.seq).padStart(6, '0')}`, data, saldoApos: saldo - cents }
}

// ---------- boleto ----------
export async function payBoleto({ codigo }) {
  await wait(); auth()
  const b = lerBoleto(codigo)
  if (!b) throw new ApiError('INVALID_BOLETO', 'Código do boleto inválido. Confira os números.')
  if (b.cents <= 0) throw new ApiError('INVALID_AMOUNT', 'Este boleto não tem valor.')
  const db = load()
  const saldo = saldoDe(db)
  if (b.cents > saldo) throw new ApiError('INSUFFICIENT_FUNDS', 'Saldo insuficiente para este boleto.')
  if (db.tx.some((x) => x.codigo === b.codigo)) throw new ApiError('ALREADY_PAID', 'Este boleto já foi pago.')
  const data = stamp(new Date())
  db.seq += 1
  db.tx.push({ id: 't' + id(), data, nome: b.banco, info: 'Boleto pago', cents: -b.cents, cat: 'Outros', icon: 'boleto', codigo: b.codigo })
  save(db)
  return { id: `B-AUR-${new Date().getFullYear()}-${String(db.seq).padStart(6, '0')}`, data, saldoApos: saldo - b.cents, ...b }
}

// ---------- recarga ----------
export const OPERADORAS = ['Vivo', 'Claro', 'TIM', 'Oi']
export const VALORES_RECARGA = [1500, 2000, 3000, 5000, 10000]
export async function rechargePhone({ operadora, numero, cents }) {
  await wait(); auth()
  const d = String(numero ?? '').replace(/\D/g, '')
  if (!OPERADORAS.includes(operadora)) throw new ApiError('INVALID_OPERATOR', 'Escolha a operadora.')
  if (d.length !== 11 || d[2] !== '9') throw new ApiError('INVALID_PHONE', 'Digite o celular com DDD.')
  if (!VALORES_RECARGA.includes(cents)) throw new ApiError('INVALID_AMOUNT', 'Escolha um dos valores de recarga.')
  const db = load()
  const saldo = saldoDe(db)
  if (cents > saldo) throw new ApiError('INSUFFICIENT_FUNDS', 'Saldo insuficiente para a recarga.')
  const data = stamp(new Date())
  db.seq += 1
  db.tx.push({ id: 't' + id(), data, nome: 'Recarga ' + operadora, info: 'Recarga de celular', cents: -cents, cat: 'Outros', icon: 'celular', numero: d })
  save(db)
  return { id: `R-AUR-${new Date().getFullYear()}-${String(db.seq).padStart(6, '0')}`, data, saldoApos: saldo - cents }
}

// ---------- investimentos ----------
export async function getMarket() {
  await wait(); auth()
  const t = Date.now()
  return ATIVOS.map(({ sym, nome, tipo, logo, juros }) => ({ sym, nome, tipo, logo, juros, preco: Math.round(preco(sym, t)), varDia: variacaoDia(sym, t), serie: serie(sym, 30 * 864e5, 40, t).map(Math.round) }))
}

// posição: quantidade (fracionária) e quanto custou no total, para calcular o lucro
export async function getInvestments() {
  await wait(); auth()
  const t = Date.now()
  return Object.entries(load().invest || {}).map(([sym, p]) => ({ sym, qtd: p.qtd, custo: p.custo, valor: Math.round(p.qtd * preco(sym, t)) }))
}

// lado 'compra' tira da conta; 'venda' devolve. Valor em centavos, ao preço de agora
export async function tradeAsset({ sym, lado, cents, tudo = false }) {
  await wait(); auth()
  const a = ativo(sym)
  if (!a) throw new ApiError('NOT_FOUND', 'Investimento não encontrado.')
  // resgatar tudo: o valor é o da posição ao preço de agora
  if (lado === 'venda' && tudo) { const p = load().invest?.[sym]; cents = p ? Math.round(p.qtd * preco(sym)) : 0 }
  if (!Number.isInteger(cents) || cents < 100) throw new ApiError('INVALID_AMOUNT', 'O valor mínimo é R$ 1,00.')
  const db = load(); db.invest ||= {}
  const p = db.invest[sym] || { qtd: 0, custo: 0 }
  const px = preco(sym), qtd = cents / px
  if (lado === 'compra') {
    if (cents > saldoDe(db)) throw new ApiError('INSUFFICIENT_FUNDS', 'Saldo insuficiente na conta.')
    p.qtd += qtd; p.custo += cents
  } else if (lado === 'venda') {
    const tem = Math.round(p.qtd * px)
    if (cents > tem) throw new ApiError('INSUFFICIENT_FUNDS', 'Valor maior que o investido.')
    p.custo -= Math.round(p.custo * (cents / tem)) // baixa o custo na mesma proporção vendida
    p.qtd = cents === tem ? 0 : p.qtd - qtd
  } else throw new ApiError('INVALID_SIDE', 'Escolha comprar ou vender.')
  if (p.qtd > 0) db.invest[sym] = p; else delete db.invest[sym]
  db.tx.push({ id: 't' + id(), data: stamp(new Date()), nome: a.nome, info: lado === 'compra' ? 'Investimento aplicado' : 'Investimento resgatado', cents: lado === 'compra' ? -cents : cents, cat: null, icon: 'invest' })
  save(db)
  return { sym, qtd: p.qtd, custo: p.custo, preco: Math.round(px), saldo: saldoDe(db) }
}

// ---------- cofrinhos ----------
export async function listCofrinhos() { await wait(); auth(); return load().cofrinhos }

export async function createCofrinho({ nome, alvo }) {
  await wait(); auth()
  if (!nome?.trim()) throw new ApiError('INVALID_NAME', 'Dê um nome ao cofrinho.')
  if (!Number.isInteger(alvo) || alvo <= 0) throw new ApiError('INVALID_AMOUNT', 'A meta precisa ser maior que zero.')
  const db = load()
  const c = { id: 'c' + id(), nome: nome.trim(), alvo, guardado: 0, mes: 0 }
  db.cofrinhos.push(c); save(db)
  return c
}

// delta > 0 guarda (sai da conta); delta < 0 retira (volta para a conta)
export async function moveCofrinho(cid, delta) {
  await wait(); auth()
  const db = load()
  const c = db.cofrinhos.find((x) => x.id === cid)
  if (!c) throw new ApiError('NOT_FOUND', 'Cofrinho não encontrado.')
  if (delta > 0 && delta > saldoDe(db)) throw new ApiError('INSUFFICIENT_FUNDS', 'Saldo insuficiente na conta.')
  if (delta < 0 && -delta > c.guardado) throw new ApiError('INSUFFICIENT_FUNDS', 'Valor maior que o guardado.')
  c.guardado += delta
  db.tx.push({ id: 't' + id(), data: stamp(new Date()), nome: c.nome, info: delta > 0 ? 'Guardado no cofrinho' : 'Retirado do cofrinho', cents: -delta, cat: null, icon: 'cofre' })
  save(db)
  return c
}

// ---------- cartões ----------
export async function listCards() { await wait(); auth(); return load().cartoes }

export async function createCard({ apelido, tipo, estilo }) {
  await wait(); auth()
  const db = load()
  const rnd = (a, b) => String(a + Math.floor(Math.random() * (b - a)))
  const k = { id: 'k' + id(), estilo, nome: (apelido?.trim() || tipo).toUpperCase().slice(0, 14), tipo, final: rnd(1000, 9999), val: '12/31', cvv: rnd(100, 999), bloq: false, cancelado: false }
  db.cartoes.push(k); save(db)
  return k
}

// motivo: 'temp' | 'perda' | 'roubo'. perda/roubo cancelam de vez.
export async function setCardBlocked(kid, bloq, motivo = 'temp') {
  await wait(); auth()
  const db = load()
  const k = db.cartoes.find((x) => x.id === kid)
  if (!k) throw new ApiError('NOT_FOUND', 'Cartão não encontrado.')
  if (!bloq && k.cancelado) throw new ApiError('CARD_CANCELLED', 'Cartão cancelado não pode ser desbloqueado.')
  k.bloq = bloq
  if (bloq && motivo !== 'temp') k.cancelado = true
  save(db)
  return k
}
