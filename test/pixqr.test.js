import { test } from 'node:test'
import assert from 'node:assert/strict'
import { chaveDoQr, lerColado, tipoChave, CODIGO_FATURA } from '../src/pixqr.js'

test('BR Code: extrai chave e valor', () => {
  const qr = '00020126360014BR.GOV.BCB.PIX0114+55359981244715204000053039865406150.005802BR5912JULIA RAMOS6009ITAJUBA62070503***6304ABCD'
  assert.deepEqual(chaveDoQr(qr), { chave: '+5535998124471', cents: 15000 })
})
test('QR só com a chave', () => assert.deepEqual(chaveDoQr('lucas.m@email.com'), { chave: 'lucas.m@email.com', cents: 0 }))
test('texto qualquer não vira chave', () => assert.equal(chaveDoQr('isso não é uma chave pix'), null))

test('copia e cola: código completo, só a chave e texto inválido', () => {
  const qr = '00020126360014BR.GOV.BCB.PIX0114+55359981244715204000053039865406150.005802BR5912JULIA RAMOS6009ITAJUBA62070503***6304ABCD'
  assert.deepEqual(lerColado(' ' + qr + '\n'), { chave: '+5535998124471', cents: 15000 })
  assert.deepEqual(lerColado('(35) 99812-4471'), { chave: '(35) 99812-4471', cents: 0 })
  assert.deepEqual(lerColado(''), { chave: '', cents: 0 })
  assert.equal(tipoChave(lerColado('000201 código quebrado').chave), null)
})
test('código da fatura é lido pela Área Pix', () => {
  const { chave, cents } = lerColado(CODIGO_FATURA)
  assert.equal(tipoChave(chave), 'Chave aleatória')
  assert.equal(cents, 34000)
})
test('tipo da chave, com e sem pontuação', () => {
  const casos = {
    'lucas.m@email.com': 'E-mail', '+5535998124471': 'Celular', '(35) 99812-4471': 'Celular', '35 99812-4471': 'Celular', '35998124471': 'Celular',
    '123.456.789-09': 'CPF', '12345678909': 'CPF', '12.345.678/0001-90': 'CNPJ', '12345678000190': 'CNPJ',
    '123e4567-e89b-42d3-a456-426614174000': 'Chave aleatória', '12345': null, '11111111111': null, 'abc35998124471': null, '': null,
  }
  for (const [k, tipo] of Object.entries(casos)) assert.equal(tipoChave(k), tipo, k)
})
