import { monthKeyOf } from './format.js'

// retrospectiva do último mês fechado (o atual ainda está correndo); null se não houve gasto
export function resumoDoMes(tx, hoje = new Date()) {
  const chave = (n) => monthKeyOf(new Date(hoje.getFullYear(), hoje.getMonth() - n, 1))
  const gastos = (k) => tx.filter((x) => x.cents < 0 && x.cat && x.data.startsWith(k))
  const soma = (l) => Math.abs(l.reduce((a, x) => a + x.cents, 0))
  const mes = chave(1), doMes = gastos(mes), gasto = soma(doMes), antes = soma(gastos(chave(2)))
  if (!gasto) return null
  const porCat = {}
  for (const x of doMes) porCat[x.cat] = (porCat[x.cat] || 0) - x.cents
  const [cat, cents] = Object.entries(porCat).sort((a, b) => b[1] - a[1])[0]
  const maior = doMes.reduce((a, x) => (x.cents < a.cents ? x : a))
  return {
    mes, gasto, compras: doMes.length,
    top: { cat, cents, pct: Math.round((cents / gasto) * 100) },
    maior: { nome: maior.nome, cents: -maior.cents },
    dif: antes ? Math.round((gasto / antes - 1) * 100) : null, // negativo = gastou menos que no mês anterior
    sobrou: tx.filter((x) => x.data.startsWith(mes) && x.icon !== 'cofre').reduce((a, x) => a + x.cents, 0),
  }
}
