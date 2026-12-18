// Lê a linha digitável de um boleto bancário (47 números) e confere os dígitos verificadores.
// Layout: campo1 (banco+moeda+5 livres, DV) · campo2 (10 livres, DV) · campo3 (10 livres, DV) · DV geral · fator de vencimento (4) + valor (10)
const so = (s) => String(s ?? '').replace(/\D/g, '')

const mod10 = (n) => {
  let s = 0
  ;[...n].reverse().forEach((c, i) => { const p = +c * (i % 2 ? 1 : 2); s += p > 9 ? p - 9 : p })
  return (10 - (s % 10)) % 10
}
const mod11 = (n) => {
  let s = 0
  ;[...n].reverse().forEach((c, i) => { s += +c * (2 + (i % 8)) })
  const d = 11 - (s % 11)
  return d === 0 || d >= 10 ? 1 : d
}

// fator 1000 = 22/02/2025 (o contador reiniciou depois de 9999); 0 = sem vencimento
const BASE_FATOR = Date.UTC(2025, 1, 22)
const vencDe = (fator) => (fator ? new Date(BASE_FATOR + (fator - 1000) * 864e5).toISOString().slice(0, 10) : null)
const fatorDe = (iso) => 1000 + Math.round((Date.parse(iso + 'T00:00:00Z') - BASE_FATOR) / 864e5)

const BANCOS = { '001': 'Banco do Brasil', '033': 'Santander', '104': 'Caixa', '237': 'Bradesco', '341': 'Itaú', '260': 'Nu Pagamentos', '077': 'Inter' }

// devolve { cents, venc, banco, codigo } ou null se a linha não for válida
export function lerBoleto(texto) {
  const d = so(texto)
  if (d.length !== 47) return null
  const c1 = d.slice(0, 9), c2 = d.slice(10, 20), c3 = d.slice(21, 31)
  if (mod10(c1) !== +d[9] || mod10(c2) !== +d[20] || mod10(c3) !== +d[31]) return null
  const fator = d.slice(33, 37), valor = d.slice(37, 47)
  const barras = d.slice(0, 4) + fator + valor + d.slice(4, 9) + c2 + c3 // código de barras sem o DV geral
  if (mod11(barras) !== +d[32]) return null
  return { cents: +valor, venc: vencDe(+fator), banco: BANCOS[d.slice(0, 3)] || 'Banco ' + d.slice(0, 3), codigo: d }
}

// monta uma linha digitável válida (para o botão "usar boleto de exemplo" e para os testes)
export function gerarBoleto({ banco = '341', cents, venc, livre = '1234567890123456789012345' }) {
  const fator = venc ? String(fatorDe(venc)).padStart(4, '0') : '0000'
  const valor = String(cents).padStart(10, '0')
  const geral = mod11(banco + '9' + fator + valor + livre)
  const c1 = banco + '9' + livre.slice(0, 5), c2 = livre.slice(5, 15), c3 = livre.slice(15, 25)
  return c1 + mod10(c1) + c2 + mod10(c2) + c3 + mod10(c3) + geral + fator + valor
}

// 34191.23456 78901.234567 89012.345678 9 12340000012345
export const formatarBoleto = (texto) => {
  const d = so(texto).slice(0, 47)
  const partes = [[0, 5, '.'], [5, 10, ' '], [10, 15, '.'], [15, 21, ' '], [21, 26, '.'], [26, 32, ' '], [32, 33, ' '], [33, 47, '']]
  return partes.map(([a, b, sep]) => d.slice(a, b) + (d.length > b ? sep : '')).join('')
}
