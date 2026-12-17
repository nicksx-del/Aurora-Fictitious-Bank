import { test } from 'node:test'
import assert from 'node:assert/strict'
import { resumoDoMes } from '../src/resumo.js'

const t = (data, nome, cents, cat = null, icon = 'x') => ({ data: data + 'T10:00:00', nome, cents, cat, icon })
const tx = [
  t('2026-11-10', 'Mercado', -20000, 'Mercado'),
  t('2026-12-05', 'Salário', 100000), t('2026-12-07', 'Mercado', -6000, 'Mercado'), t('2026-12-09', 'Mercado', -4000, 'Mercado'),
  t('2026-12-10', 'Cinema', -5000, 'Lazer'), t('2026-12-11', 'Viagem', -30000, null, 'cofre'),
  t('2027-01-02', 'Mercado', -99900, 'Mercado'),
]
test('resumo usa o mês fechado, inclusive na virada do ano', () => {
  assert.deepEqual(resumoDoMes(tx, new Date(2027, 0, 31)), {
    mes: '2026-12', gasto: 15000, compras: 3, top: { cat: 'Mercado', cents: 10000, pct: 67 },
    maior: { nome: 'Mercado', cents: 6000 }, dif: -25, sobrou: 85000,
  })
})
test('sem mês anterior não compara; sem gastos não há resumo', () => {
  assert.equal(resumoDoMes(tx, new Date(2026, 11, 1)).dif, null)
  assert.equal(resumoDoMes(tx, new Date(2026, 4, 1)), null)
})
