import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ATIVOS, preco, variacaoDia, serie } from '../src/mercado.js'

test('mesmo instante, mesmo preço; preço sempre positivo', () => {
  const t = Date.UTC(2026, 11, 18, 15)
  for (const a of ATIVOS) { assert.equal(preco(a.sym, t), preco(a.sym, t)); assert.ok(preco(a.sym, t) > 0) }
})

test('renda fixa só sobe; ações e cripto sobem e caem', () => {
  const t = Date.UTC(2026, 11, 18, 15)
  const s = serie('SELIC29', 30 * 864e5, 30, t)
  assert.ok(s.every((v, i) => !i || v > s[i - 1]))
  const p = serie('PETR4', 30 * 864e5, 60, t)
  assert.ok(p.some((v, i) => i && v > p[i - 1]) && p.some((v, i) => i && v < p[i - 1]))
})

test('variação do dia é pequena e plausível', () => {
  for (const a of ATIVOS) assert.ok(Math.abs(variacaoDia(a.sym, Date.UTC(2026, 11, 18, 20))) < 0.5, a.sym)
})
