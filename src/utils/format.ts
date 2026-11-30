export const texto = (s: string) =>
  s
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
export const digitos = (s: string) => s.replace(/\D/g, '')
export function documento(s: string) {
  return digitos(s)
    .replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4')
    .replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5')
}
export function valor(s: string) {
  const n = s.trim().replace(/^R\$\s*/, '')
  if (/^[+-]?(?:\d+|\d{1,3}(?:\.\d{3})+),\d{1,2}$/.test(n))
    return Number(n.replace(/\./g, '').replace(',', '.'))
  if (/^[+-]?\d{1,3}(?:\.\d{3})+$/.test(n)) return Number(n.replace(/\./g, ''))
  return /^[+-]?\d+(?:\.\d{1,2})?$/.test(n) ? Number(n) : NaN
}
export function data(s: string) {
  const iso = s.trim().replace(/^(\d{2})\/(\d{2})\/(\d{4})$/, '$3-$2-$1')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return new Date(NaN)
  const d = new Date(iso + 'T00:00:00')
  const [y, m, day] = iso.split('-').map(Number)
  return d.getFullYear() === y && d.getMonth() + 1 === m && d.getDate() === day
    ? d
    : new Date(NaN)
}
export const moeda = (n: number) =>
  n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
export function documentoValido(s: string) {
  if (!/^[\d./\s-]+$/.test(s)) return false
  const n = digitos(s)
  if (![11, 14].includes(n.length) || /^(\d)\1+$/.test(n)) return false
  const base = n.slice(0, -2)
  function verificador(seq: string) {
    const pesos =
      n.length === 11
        ? [...seq].map((_, i) => seq.length + 1 - i)
        : [...seq].map((_, i) => ((seq.length - 1 - i) % 8) + 2)
    const resto =
      [...seq].reduce((sum, v, i) => sum + Number(v) * pesos[i], 0) % 11
    return resto < 2 ? 0 : 11 - resto
  }
  const primeiro = base + verificador(base)
  return primeiro + verificador(primeiro) === n
}
