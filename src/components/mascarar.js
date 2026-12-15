// esconde o meio da chave, como os bancos fazem no comprovante
export function mascarar(k = '') {
  const at = k.indexOf('@')
  if (at > 0) return k.slice(0, Math.min(3, at)) + '•••' + k.slice(at)
  if (k.length <= 6) return k
  return k.slice(0, 3) + k.slice(3, -2).replace(/[0-9A-Za-z]/g, '•') + k.slice(-2)
}
