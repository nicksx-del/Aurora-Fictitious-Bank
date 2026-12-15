import { test } from 'node:test'
import assert from 'node:assert/strict'
import { chaveDoQr } from '../src/pixqr.js'

test('BR Code: extrai chave e valor', () => {
  const qr = '00020126360014BR.GOV.BCB.PIX0114+55359981244715204000053039865406150.005802BR5912JULIA RAMOS6009ITAJUBA62070503***6304ABCD'
  assert.deepEqual(chaveDoQr(qr), { chave: '+5535998124471', cents: 15000 })
})
test('QR só com a chave', () => assert.deepEqual(chaveDoQr('lucas.m@email.com'), { chave: 'lucas.m@email.com', cents: 0 }))
test('texto qualquer não vira chave', () => assert.equal(chaveDoQr('isso não é uma chave pix'), null))
