import { test, beforeEach } from 'node:test'
import assert from 'node:assert/strict'
import * as api from '../src/mock/fakeServer.js'

beforeEach(() => { api.setLatency(0); api.resetDemo(); api.logout() })

const entrar = () => api.login({ cpf: '123.456.789-09', senha: '1234' })

test('login recusa CPF curto e senha curta', async () => {
  await assert.rejects(api.login({ cpf: '123', senha: '1234' }), { code: 'INVALID_CREDENTIALS' })
  await assert.rejects(api.login({ cpf: '12345678909', senha: '12' }), { code: 'INVALID_CREDENTIALS' })
})

test('sem login a API recusa', async () => {
  await assert.rejects(api.getAccount(), { code: 'UNAUTHENTICATED' })
})

test('Pix debita o saldo e entra no extrato', async () => {
  await entrar()
  const { saldo } = await api.getAccount()
  const r = await api.pixTransfer({ chave: 'a@b.co', nome: 'Teste', banco: 'X', cents: 5000 })
  assert.equal(r.saldoApos, saldo - 5000)
  assert.equal((await api.getAccount()).saldo, saldo - 5000)
  assert.equal((await api.getStatement())[0].cents, -5000)
})

test('Pix recusa zero, fracionado e acima do saldo', async () => {
  await entrar()
  const { saldo } = await api.getAccount()
  for (const cents of [0, -1, 10.5]) await assert.rejects(api.pixTransfer({ chave: 'k', nome: 'n', banco: 'b', cents }), { code: 'INVALID_AMOUNT' })
  await assert.rejects(api.pixTransfer({ chave: 'k', nome: 'n', banco: 'b', cents: saldo + 1 }), { code: 'INSUFFICIENT_FUNDS' })
  assert.equal((await api.getAccount()).saldo, saldo)
})

test('cofrinho tira da conta e retirar devolve', async () => {
  await entrar()
  const [c] = await api.listCofrinhos()
  const { saldo } = await api.getAccount()
  await api.moveCofrinho(c.id, 5000)
  assert.equal((await api.getAccount()).saldo, saldo - 5000)
  await api.moveCofrinho(c.id, -5000)
  assert.equal((await api.getAccount()).saldo, saldo)
  await assert.rejects(api.moveCofrinho(c.id, -(c.guardado + 1)), { code: 'INSUFFICIENT_FUNDS' })
})

test('cofrinho novo exige nome e meta', async () => {
  await entrar()
  await assert.rejects(api.createCofrinho({ nome: ' ', alvo: 100 }), { code: 'INVALID_NAME' })
  await assert.rejects(api.createCofrinho({ nome: 'x', alvo: 0 }), { code: 'INVALID_AMOUNT' })
  assert.equal((await api.createCofrinho({ nome: 'x', alvo: 100 })).guardado, 0)
})

test('cartão cancelado não desbloqueia; temporário sim', async () => {
  await entrar()
  const [a, b] = await api.listCards()
  await api.setCardBlocked(a.id, true, 'temp')
  assert.equal((await api.setCardBlocked(a.id, false)).bloq, false)
  await api.setCardBlocked(b.id, true, 'roubo')
  await assert.rejects(api.setCardBlocked(b.id, false), { code: 'CARD_CANCELLED' })
})

test('gastos do mês somam só saídas com categoria', async () => {
  await entrar()
  const mes = api.monthKey(new Date())
  const g = await api.getSpending(mes)
  assert.ok(g.length > 0 && g.every((x) => x.cents > 0))
  const mercado = (await api.getStatement()).filter((x) => x.cat === 'Mercado' && x.data.startsWith(mes)).reduce((a, x) => a - x.cents, 0)
  assert.equal(g.find((x) => x.cat === 'Mercado').cents, mercado)
})

test('criar conta valida e já entra com o nome informado', async () => {
  await assert.rejects(api.register({ nome: ' ', cpf: '12345678909', senha: '1234' }), { code: 'INVALID_NAME' })
  await assert.rejects(api.register({ nome: 'Ana', cpf: '123', senha: '1234' }), { code: 'INVALID_CPF' })
  await assert.rejects(api.register({ nome: 'Ana', cpf: '12345678909', senha: '12' }), { code: 'WEAK_PASSWORD' })
  await api.register({ nome: ' Ana Souza ', cpf: '123.456.789-09', senha: '1234' })
  const { user } = await api.getAccount()
  assert.equal(user.nome, 'Ana Souza')
  assert.equal(user.cpf, '12345678909')
})

test('boleto debita, entra no extrato e não paga duas vezes', async () => {
  const { gerarBoleto } = await import('../src/boleto.js')
  await entrar()
  const { saldo } = await api.getAccount()
  const codigo = gerarBoleto({ cents: 4590, venc: '2027-01-10' })
  const r = await api.payBoleto({ codigo })
  assert.equal(r.saldoApos, saldo - 4590)
  assert.equal((await api.getStatement())[0].info, 'Boleto pago')
  await assert.rejects(api.payBoleto({ codigo }), { code: 'ALREADY_PAID' })
  await assert.rejects(api.payBoleto({ codigo: '123' }), { code: 'INVALID_BOLETO' })
})

test('recarga valida operadora, celular e valor, e debita', async () => {
  await entrar()
  const { saldo } = await api.getAccount()
  await assert.rejects(api.rechargePhone({ operadora: 'X', numero: '11912345678', cents: 2000 }), { code: 'INVALID_OPERATOR' })
  await assert.rejects(api.rechargePhone({ operadora: 'Vivo', numero: '1191234', cents: 2000 }), { code: 'INVALID_PHONE' })
  await assert.rejects(api.rechargePhone({ operadora: 'Vivo', numero: '11912345678', cents: 1234 }), { code: 'INVALID_AMOUNT' })
  const r = await api.rechargePhone({ operadora: 'TIM', numero: '(11) 91234-5678', cents: 2000 })
  assert.equal(r.saldoApos, saldo - 2000)
})

test('investir tira da conta, resgatar devolve, e não vende mais do que tem', async () => {
  await entrar()
  const { saldo } = await api.getAccount()
  await api.tradeAsset({ sym: 'PETR4', lado: 'compra', cents: 10000 })
  assert.equal((await api.getAccount()).saldo, saldo - 10000)
  const [pos] = await api.getInvestments()
  assert.equal(pos.sym, 'PETR4'); assert.equal(pos.custo, 10000)
  await assert.rejects(api.tradeAsset({ sym: 'PETR4', lado: 'venda', cents: pos.valor + 100 }), { code: 'INSUFFICIENT_FUNDS' })
  await assert.rejects(api.tradeAsset({ sym: 'XXX', lado: 'compra', cents: 1000 }), { code: 'NOT_FOUND' })
  await api.tradeAsset({ sym: 'PETR4', lado: 'venda', tudo: true })
  assert.deepEqual(await api.getInvestments(), [])
  assert.equal(api.getMarket ? (await api.getMarket()).length > 10 : true, true)
})
