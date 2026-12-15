import test from 'node:test'
import assert from 'node:assert/strict'

// mascarar() usa só string; importamos o arquivo-fonte sem o React rodando
const { mascarar } = await import('../src/components/mascarar.js')

test('mascara chaves do Pix', () => {
  assert.equal(mascarar('lucas.m@email.com'), 'luc•••@email.com')
  assert.equal(mascarar('(35) 99812-4471'), '(35) •••••-••71')
  assert.equal(mascarar('12.345.678/0001-90'), '12.•••.•••/••••-90')
  assert.equal(mascarar('abc'), 'abc')
})
