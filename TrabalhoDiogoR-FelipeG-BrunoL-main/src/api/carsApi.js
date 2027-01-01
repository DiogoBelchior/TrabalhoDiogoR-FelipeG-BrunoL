import { fetchJson } from '../utils/fetchJson.js'
import { mpgToL100km } from '../utils/format.js'

const BASE = '/api-carros/records'
export const API_LIMIT = 100
const FIELDS = 'id,make,model,year,fueltype1,cylinders,drive,vclass,comb08,startstop,createdon'
// Nestes combustíveis o campo comb08 não são milhas por galão (é um equivalente).
const NO_LITRES = ['Electricity', 'Hydrogen']

export const FUELS = [
  ['Regular Gasoline', 'Gasolina'],
  ['Premium Gasoline', 'Gasolina premium'],
  ['Midgrade Gasoline', 'Gasolina intermédia'],
  ['Diesel', 'Gasóleo'],
  ['Electricity', 'Elétrico'],
  ['Natural Gas', 'Gás natural'],
  ['Hydrogen', 'Hidrogénio'],
]

const quote = (value) => `"${value.replace(/["\\]/g, ' ').trim()}"`

// A ordem pedida ao servidor decide QUE registos vêm (no máximo 100).
function orderBy(sort, order) {
  if (sort === 'consumption') return `comb08 ${order === 'asc' ? 'desc' : 'asc'}`
  if (sort === 'make') return `make ${order}, model ${order}`
  return `year ${order}`
}

export function buildUrl({ search, fuel, yearFrom, yearTo, sort, order }) {
  const where = []
  if (search.trim()) where.push(`search(make, model, ${quote(search)})`)
  if (fuel) where.push(`fueltype1 = ${quote(fuel)}`)
  if (yearFrom) where.push(`year >= ${quote(yearFrom)}`)
  if (yearTo) where.push(`year <= ${quote(yearTo)}`)
  if (sort === 'consumption' && !fuel) {
    where.push(...NO_LITRES.map((name) => `fueltype1 != ${quote(name)}`))
  }

  const params = new URLSearchParams({
    select: FIELDS,
    limit: String(API_LIMIT),
    offset: '0',
    order_by: orderBy(sort, order),
  })
  if (where.length) params.set('where', where.join(' and '))
  return `${BASE}?${params}`
}

const YES_NO = { Y: true, N: false }

export function normalizeCar(raw) {
  const fuel = raw.fueltype1 ?? ''
  return {
    id: String(raw.id),
    make: raw.make || '',
    model: raw.model || '',
    year: Number(raw.year) || null,
    fuel,
    cylinders: raw.cylinders ?? null,
    drive: raw.drive || '',
    category: raw.vclass || '',
    consumption: NO_LITRES.includes(fuel) ? null : mpgToL100km(raw.comb08),
    startStop: YES_NO[raw.startstop] ?? null,
    createdOn: raw.createdon || '',
  }
}

// Aceita [], { data: [] } e o formato desta API, { total_count, results: [] }.
export function normalizePayload(payload) {
  const list = Array.isArray(payload) ? payload : (payload?.results ?? payload?.data)
  const cars = Array.isArray(list) ? list.filter((item) => item?.id != null).map(normalizeCar) : []
  return { cars, total: payload?.total_count ?? cars.length }
}

export async function searchCars(criteria, options) {
  return normalizePayload(await fetchJson(buildUrl(criteria), options))
}
