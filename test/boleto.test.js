import { test } from 'node:test'
import assert from 'node:assert/strict'
import { lerBoleto, gerarBoleto, formatarBoleto } from '../src/boleto.js'

test('boleto gerado é lido de volta com valor, vencimento e banco', () => {
  const b = gerarBoleto({ cents: 15990, venc: '2026-12-20' })
  assert.equal(b.length, 47)
  assert.deepEqual(lerBoleto(formatarBoleto(b)), { cents: 15990, venc: '2026-12-20', banco: 'Itaú', codigo: b })
})

test('um número trocado ou faltando invalida a linha', () => {
  const b = gerarBoleto({ cents: 5000, venc: '2027-01-05' })
  const trocado = b.slice(0, 40) + ((+b[40] + 1) % 10) + b.slice(41)
  assert.equal(lerBoleto(trocado), null)
  assert.equal(lerBoleto(b.slice(1)), null)
  assert.equal(lerBoleto(''), null)
})
