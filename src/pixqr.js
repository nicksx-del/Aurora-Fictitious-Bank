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
    return chave ? { chave, cents: Math.round(+valor * 100) || 0 } : null
  }
  // QR que é só a chave (e-mail, telefone, CPF, chave aleatória)
  return t && t.length <= 77 && !/\s/.test(t) ? { chave: t, cents: 0 } : null
}

// texto do "copia e cola": código Pix completo ou só a chave. Não reconhecido volta cortado, para a tela mostrar o erro
export const lerColado = (texto) => chaveDoQr(texto) || { chave: texto.trim().slice(0, 80), cents: 0 }

function cpfValido(d) {
  if (/^(\d)\1+$/.test(d)) return false
  const dv = (n) => { let s = 0; for (let i = 0; i < n; i++) s += +d[i] * (n + 1 - i); return ((s * 10) % 11) % 10 }
  return dv(9) === +d[9] && dv(10) === +d[10]
}

export function tipoChave(k) {
  if (/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(k)) return 'E-mail'
  if (/^([0-9a-f]{32}|[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12})$/i.test(k)) return 'Chave aleatória'
  if (/^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(k)) return 'CPF'
  if (/^(\d{14}|\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2})$/.test(k)) return 'CNPJ'
  // shortcut: 11 números sem pontuação podem ser CPF ou celular; decide pelo dígito verificador (o banco real consulta a chave)
  if (/^\d{11}$/.test(k) && cpfValido(k)) return 'CPF'
  if (/^(\+55)?[\d\s().-]+$/.test(k) && /^[1-9]{2}(9\d{8}|[2-5]\d{7})$/.test(k.replace(/^\+55/, '').replace(/\D/g, ''))) return 'Celular'
  return null
}

// código fictício da fatura: chave zerada e sem o CRC final, para nenhum banco de verdade aceitar
export const CODIGO_FATURA = '00020126580014BR.GOV.BCB.PIX013600000000-0000-4000-8000-0000000000005204000053039865406340.005802BR5912BANCO AURORA6009SAO PAULO'
