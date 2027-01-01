import { describe, expect, it } from 'vitest'
import { buildUrl, normalizePayload } from '../src/api/carsApi.js'

const base = { search: '', fuel: '', yearFrom: '', yearTo: '', sort: 'year', order: 'desc' }
const params = (criteria) => new URL(buildUrl(criteria), 'http://x').searchParams

describe('buildUrl', () => {
  it('sem filtros não envia where', () => {
    expect(params(base).has('where')).toBe(false)
    expect(params(base).get('order_by')).toBe('year desc')
    expect(params(base).get('limit')).toBe('100')
  })

  it('junta pesquisa, combustível e anos, sem deixar fechar as aspas', () => {
    const where = params({ ...base, search: 'a4" or 1', fuel: 'Diesel', yearFrom: '2020', yearTo: '2022' }).get('where')
    expect(where).toBe(
      'search(make, model, "a4  or 1") and fueltype1 = "Diesel" and year >= "2020" and year <= "2022"',
    )
  })

  it('consumo ascendente pede mais milhas por galão primeiro e exclui elétricos', () => {
    const query = params({ ...base, sort: 'consumption', order: 'asc' })
    expect(query.get('order_by')).toBe('comb08 desc')
    expect(query.get('where')).toContain('fueltype1 != "Electricity"')
  })
})

describe('normalizePayload', () => {
  const raw = { id: '1', make: 'Audi', model: 'A4', year: '2020', fueltype1: 'Diesel', comb08: 40, startstop: 'Y' }

  it('aceita [], {data: []} e {results: []}', () => {
    for (const payload of [[raw], { data: [raw] }, { total_count: 1, results: [raw] }]) {
      expect(normalizePayload(payload).cars).toHaveLength(1)
    }
    expect(normalizePayload(null)).toEqual({ cars: [], total: 0 })
  })

  it('converte os tipos', () => {
    const [car] = normalizePayload([raw]).cars
    expect(car.year).toBe(2020)
    expect(car.startStop).toBe(true)
    expect(car.consumption).toBeCloseTo(5.88, 2)
  })

  it('não calcula litros para elétricos e marca valores desconhecidos', () => {
    const [car] = normalizePayload([{ ...raw, fueltype1: 'Electricity', startstop: null }]).cars
    expect(car.consumption).toBeNull()
    expect(car.startStop).toBeNull()
  })
})
