// Notificações montadas a partir dos dados que o app já tem (extrato, cofrinhos, saldo).
import { brl, monthKeyOf } from './format.js'

const DIAS = 14
export function avisos({ tx, cofrinhos, saldo }, agora = new Date()) {
  const out = []
  const desde = +agora - DIAS * 864e5
  for (const x of tx) {
    if (x.cents <= 0 || +new Date(x.data) < desde) continue
    const pix = x.info === 'Pix recebido'
    out.push({ id: 'tx-' + x.id, data: x.data, icon: pix ? 'pix' : x.icon || 'salario', to: '/extrato',
      titulo: pix ? 'Pix recebido' : x.info, texto: `${brl(x.cents)} ${pix ? 'de' : '·'} ${x.nome}` })
  }
  for (const c of cofrinhos) {
    if (c.guardado >= c.alvo) out.push({ id: `meta-${c.id}-${c.alvo}`, icon: 'cofre', to: '/cofrinhos', titulo: 'Meta batida!', texto: `O cofrinho "${c.nome}" chegou a ${brl(c.alvo)}.` })
  }
  const gasto = (k) => -tx.filter((x) => x.cents < 0 && x.cat && x.data.startsWith(k)).reduce((a, x) => a + x.cents, 0)
  const mes = monthKeyOf(agora), ant = monthKeyOf(new Date(agora.getFullYear(), agora.getMonth() - 1, 1))
  if (gasto(ant) && gasto(mes) > gasto(ant)) out.push({ id: 'gasto-' + mes, icon: 'gastos', to: '/gastos', titulo: 'Gastos acima do mês passado', texto: `${brl(gasto(mes))} este mês, contra ${brl(gasto(ant))} no anterior.` })
  if (saldo < 10000) out.push({ id: 'saldo-baixo-' + mes, icon: 'salario', to: '/', titulo: 'Saldo baixo', texto: `Sua conta tem ${brl(saldo)}.` })
  // alertas (sem data) primeiro, depois o mais recente
  return out.sort((a, b) => (a.data ? 1 : 0) - (b.data ? 1 : 0) || (b.data || '').localeCompare(a.data || ''))
}
