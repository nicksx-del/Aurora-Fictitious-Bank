// Lê o texto de um QR de Pix (BR Code, padrão EMV "copia e cola") e devolve a chave.
// Formato: blocos ID(2) + tamanho(2) + valor; a chave fica no bloco 26, sub-bloco 01.
function blocos(s) {
  const out = {}
  for (let i = 0; i + 4 <= s.length;) {
    const id = s.slice(i, i + 2), n = +s.slice(i + 2, i + 4)
    if (!Number.isInteger(n)) break
    out[id] = s.slice(i + 4, i + 4 + n); i += 4 + n
  }
  return out
}

export function chaveDoQr(texto) {
  const t = (texto || '').trim()
  if (t.startsWith('000201')) {
    const conta = blocos(t)['26']
    const chave = conta && blocos(conta)['01']
    const valor = blocos(t)['54']
    return chave ? { chave, cents: valor ? Math.round(+valor * 100) : 0 } : null
  }
  // QR que é só a chave (e-mail, telefone, CPF, chave aleatória)
  return t && t.length <= 77 && !/\s/.test(t) ? { chave: t, cents: 0 } : null
}
