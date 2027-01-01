const isMissing = (value) => value === null || value === undefined || value === ''

// Ordena uma cópia; os valores em falta ficam sempre no fim.
export function sortCars(cars, field, order) {
  const direction = order === 'desc' ? -1 : 1
  return [...cars].sort((a, b) => {
    const x = a[field]
    const y = b[field]
    if (isMissing(x) || isMissing(y)) return Number(isMissing(x)) - Number(isMissing(y))
    const result = typeof x === 'number' ? x - y : String(x).localeCompare(String(y), 'pt-PT')
    return result * direction
  })
}

export function paginate(items, page, pageSize) {
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize))
  const current = Math.min(Math.max(1, page), totalPages)
  const start = (current - 1) * pageSize
  return { page: current, totalPages, items: items.slice(start, start + pageSize) }
}
