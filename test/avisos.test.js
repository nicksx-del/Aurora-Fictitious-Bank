import { test } from 'node:test'
import assert from 'node:assert/strict'
import { avisos } from '../src/avisos.js'

const agora = new Date(2026, 11, 18, 12)
test('Pix recebido recente vira aviso; antigo e saídas não', () => {
  const tx = [
    { id: 'a', data: '2026-12-17T10:00:00', nome: 'Lucas', info: 'Pix recebido', cents: 15000 },
    { id: 'b', data: '2026-11-01T10:00:00', nome: 'Ana', info: 'Pix recebido', cents: 9000 },
    { id: 'c', data: '2026-12-17T11:00:00', nome: 'Mercado', info: 'Débito', cents: -5000, cat: 'Mercado' },
  ]
  const r = avisos({ tx, cofrinhos: [], saldo: 50000 }, agora)
  assert.deepEqual(r.map((x) => x.id), ['tx-a'])
  assert.equal(r[0].titulo, 'Pix recebido')
})
test('meta batida, saldo baixo e gastos acima do mês passado', () => {
  const tx = [
    { id: 'p', data: '2026-11-10T10:00:00', nome: 'X', info: 'Débito', cents: -1000, cat: 'Outros' },
    { id: 'q', data: '2026-12-10T10:00:00', nome: 'Y', info: 'Débito', cents: -3000, cat: 'Outros' },
  ]
  const r = avisos({ tx, cofrinhos: [{ id: 'c1', nome: 'Viagem', alvo: 100, guardado: 100 }], saldo: 500 }, agora)
  assert.deepEqual(r.map((x) => x.titulo).sort(), ['Gastos acima do mês passado', 'Meta batida!', 'Saldo baixo'])
})
