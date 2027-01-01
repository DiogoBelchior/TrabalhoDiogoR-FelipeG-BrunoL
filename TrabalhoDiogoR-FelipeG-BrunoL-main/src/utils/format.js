const EMPTY = '—'
const dateFormat = new Intl.DateTimeFormat('pt-PT', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  timeZone: 'UTC',
})

export const text = (value) => (value ? String(value) : EMPTY)

export const formatNumber = (value, decimals = 0) =>
  Number.isFinite(value)
    ? value.toLocaleString('pt-PT', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
    : EMPTY

export const formatDate = (value) => {
  const date = new Date(value ?? '')
  return Number.isNaN(date.getTime()) ? EMPTY : dateFormat.format(date)
}

// Milhas por galão (EUA) -> litros aos 100 km
export const mpgToL100km = (mpg) => (mpg > 0 ? 235.214583 / mpg : null)
