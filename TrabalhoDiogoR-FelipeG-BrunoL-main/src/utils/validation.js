export const MIN_YEAR = 1984
export const MAX_YEAR = new Date().getFullYear() + 1

const validYear = (value) => {
  if (value === '') return true
  const year = Number(value)
  return Number.isInteger(year) && year >= MIN_YEAR && year <= MAX_YEAR
}

// Devolve { campo: mensagem } só para os campos inválidos.
export function validateFilters({ search, yearFrom, yearTo }) {
  const errors = {}
  if (search.trim().length === 1) errors.search = 'Escreve pelo menos 2 letras.'
  const yearMessage = `O ano tem de estar entre ${MIN_YEAR} e ${MAX_YEAR}.`
  if (!validYear(yearFrom)) errors.yearFrom = yearMessage
  if (!validYear(yearTo)) errors.yearTo = yearMessage
  else if (yearFrom !== '' && yearTo !== '' && Number(yearFrom) > Number(yearTo)) {
    errors.yearTo = 'O ano final não pode ser anterior ao inicial.'
  }
  return errors
}
