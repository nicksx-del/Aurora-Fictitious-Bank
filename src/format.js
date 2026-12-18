// Dinheiro sempre em centavos (inteiro); só formatamos na tela.
export const brl = (c) => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
export const signed = (c) => (c < 0 ? '− ' : '+ ') + brl(Math.abs(c))
export const cpfMask = (v) => {
  const d = v.replace(/\D/g, '').slice(0, 11)
  return d.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2')
}
export const foneMask = (v) => v.replace(/\D/g, '').slice(0, 11).replace(/^(\d{2})(\d)/, '($1) $2').replace(/(\d{5})(\d{1,4})$/, '$1-$2')
// texto de um input de dinheiro -> centavos
export const centsFrom = (txt, max = 99999999) => Math.min(max, parseInt(txt.replace(/\D/g, '') || '0', 10))
const DIA = { day: '2-digit', month: 'short' }
export function diaLabel(iso, now = new Date()) {
  const d = new Date(iso)
  const dia = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime()
  const diff = Math.round((dia(now) - dia(d)) / 864e5)
  const curto = d.toLocaleDateString('pt-BR', DIA).replace('.', '')
  if (diff === 0) return 'Hoje, ' + curto
  if (diff === 1) return 'Ontem, ' + curto
  return curto
}
export const diaChave = (iso) => iso.slice(0, 10)
export const monthKeyOf = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
export const mesNome = (key) => new Date(+key.slice(0, 4), +key.slice(5, 7) - 1, 1).toLocaleDateString('pt-BR', { month: 'long' })
