// Cotações SIMULADAS do mercado (nada aqui é preço real). O preço é uma função do tempo:
// mesmo instante = mesmo preço, em qualquer aparelho. O back-end real buscaria numa fonte de cotações.
const DIA = 864e5
// sym, nome, tipo, logo, preço base (centavos), volatilidade, juros ao ano (renda fixa)
export const ATIVOS = [
  ['SELIC29', 'Tesouro Selic 2029', 'renda', 'tesouro.png', 1650000, 0, 0.1475],
  ['IPCA35', 'Tesouro IPCA+ 2035', 'renda', 'tesouro.png', 330000, 0, 0.115],
  ['PRE31', 'Tesouro Prefixado 2031', 'renda', 'tesouro.png', 75000, 0, 0.135],
  ['BTC', 'Bitcoin', 'cripto', 'btc.svg', 56000000, 0.06, 0],
  ['ETH', 'Ethereum', 'cripto', 'eth.svg', 2000000, 0.08, 0],
  ['SOL', 'Solana', 'cripto', 'sol.svg', 110000, 0.1, 0],
  ['USDT', 'Tether', 'cripto', 'usdt.svg', 540, 0.006, 0],
  ['PETR4', 'Petrobras', 'acao', 'petr4.png', 3750, 0.03, 0],
  ['VALE3', 'Vale', 'acao', 'vale3.png', 6200, 0.03, 0],
  ['ITUB4', 'Itaú', 'acao', 'itub4.png', 3600, 0.02, 0],
  ['BBAS3', 'Banco do Brasil', 'acao', 'bbas3.png', 2700, 0.025, 0],
  ['ABEV3', 'Ambev', 'acao', 'abev3.png', 1350, 0.02, 0],
  ['WEGE3', 'WEG', 'acao', 'wege3.png', 5200, 0.025, 0],
].map(([sym, nome, tipo, logo, base, vol, juros]) => ({ sym, nome, tipo, logo, base, vol, juros }))
export const ativo = (sym) => ATIVOS.find((a) => a.sym === sym)

const fase = (s, k) => { let h = k * 7919; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 100003; return (h / 100003) * 2 * Math.PI }
const T0 = Date.UTC(2026, 0, 1)

// preço em centavos (fracionário; arredonde só para mostrar)
export function preco(sym, t = Date.now()) {
  const a = ativo(sym)
  const dias = (t - T0) / DIA
  if (a.juros) return a.base * Math.pow(1 + a.juros, dias / 365) // renda fixa: só sobe
  // soma de ondas com períodos de semanas, dias e minutos: parece mercado e é contínua
  const w = (per, k) => Math.sin(dias / per * 2 * Math.PI + fase(sym, k))
  const x = 2.2 * w(23, 1) + 1.2 * w(6.3, 2) + 0.7 * w(1.7, 3) + 0.35 * w(0.23, 4) + 0.15 * w(0.011, 5) + 0.08 * w(0.0029, 6)
  return a.base * Math.exp(a.vol * x)
}

const inicioDia = (t) => { const d = new Date(t); d.setHours(0, 0, 0, 0); return +d }
// variação desde o começo do dia, em fração (0.012 = +1,2%)
export const variacaoDia = (sym, t = Date.now()) => preco(sym, t) / preco(sym, inicioDia(t)) - 1
// pontos para o gráfico: n pontos cobrindo `janela` ms até agora
export const serie = (sym, janela = 30 * DIA, n = 60, t = Date.now()) =>
  Array.from({ length: n }, (_, i) => preco(sym, t - janela + (janela * i) / (n - 1)))
