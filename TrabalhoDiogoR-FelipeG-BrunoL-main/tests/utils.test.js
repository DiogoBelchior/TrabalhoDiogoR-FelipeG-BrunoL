import { describe, expect, it, vi } from 'vitest'
import { fetchJson } from '../src/utils/fetchJson.js'
import { formatDate, formatNumber, mpgToL100km, text } from '../src/utils/format.js'
import { paginate, sortCars } from '../src/utils/list.js'
import { validateFilters } from '../src/utils/validation.js'
import { loadJson, saveJson } from '../src/utils/storage.js'

const response = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } })

// fetch falso que só termina quando o signal é abortado
const hangingFetch = (_url, { signal }) =>
  new Promise((_, reject) => {
    signal.addEventListener('abort', () => reject(new DOMException('abort', 'AbortError')))
  })

describe('fetchJson', () => {
  it('devolve o JSON quando a resposta é OK', async () => {
    await expect(fetchJson('/x', { fetchFn: async () => response(200, { a: 1 }) })).resolves.toEqual({ a: 1 })
  })

  it('devolve null em 404 (tratado como vazio)', async () => {
    await expect(fetchJson('/x', { fetchFn: async () => response(404, {}) })).resolves.toBeNull()
  })

  it('lança uma mensagem humana quando !response.ok', async () => {
    await expect(fetchJson('/x', { fetchFn: async () => response(500, {}) })).rejects.toThrow(/servidor/i)
    await expect(fetchJson('/x', { fetchFn: async () => response(429, {}) })).rejects.toThrow(/demasiados/i)
  })

  it('distingue o timeout de um cancelamento', async () => {
    await expect(fetchJson('/x', { fetchFn: hangingFetch, timeout: 10 })).rejects.toMatchObject({
      name: 'TimeoutError',
    })
  })

  it('mantém AbortError quando o pedido é cancelado por fora', async () => {
    const controller = new AbortController()
    const promise = fetchJson('/x', { fetchFn: hangingFetch, signal: controller.signal })
    controller.abort()
    await expect(promise).rejects.toMatchObject({ name: 'AbortError' })
  })

  it('traduz uma falha de rede', async () => {
    const fetchFn = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'))
    await expect(fetchJson('/x', { fetchFn })).rejects.toThrow(/ligação/i)
  })
})

describe('format', () => {
  it('usa "—" quando não há valor', () => {
    expect(text('')).toBe('—')
    expect(formatNumber(null)).toBe('—')
    expect(formatDate('isto não é data')).toBe('—')
  })

  it('converte milhas por galão em L/100 km', () => {
    expect(mpgToL100km(25)).toBeCloseTo(9.41, 2)
    expect(mpgToL100km(0)).toBeNull()
  })

  it('formata datas em pt-PT', () => {
    expect(formatDate('2024-05-29')).toBe('29/05/2024')
  })
})

describe('list', () => {
  const cars = [
    { id: '1', make: 'Volvo', year: 2020, consumption: 8 },
    { id: '2', make: 'Audi', year: 2024, consumption: null },
    { id: '3', make: 'BMW', year: 2022, consumption: 6 },
  ]
  const ids = (list) => list.map((c) => c.id)

  it('ordena asc e desc sem alterar o original', () => {
    expect(ids(sortCars(cars, 'year', 'asc'))).toEqual(['1', '3', '2'])
    expect(ids(sortCars(cars, 'make', 'desc'))).toEqual(['1', '3', '2'])
    expect(ids(cars)).toEqual(['1', '2', '3'])
  })

  it('deixa os valores em falta no fim nos dois sentidos', () => {
    expect(ids(sortCars(cars, 'consumption', 'asc'))).toEqual(['3', '1', '2'])
    expect(ids(sortCars(cars, 'consumption', 'desc'))).toEqual(['1', '3', '2'])
  })

  it('pagina e limita a página ao intervalo válido', () => {
    expect(paginate(cars, 2, 2)).toMatchObject({ page: 2, totalPages: 2, items: [cars[2]] })
    expect(paginate(cars, 9, 2).page).toBe(2)
    expect(paginate([], 1, 10)).toMatchObject({ page: 1, totalPages: 1, items: [] })
  })
})

describe('validateFilters', () => {
  const base = { search: '', yearFrom: '', yearTo: '' }

  it('aceita filtros vazios', () => {
    expect(validateFilters(base)).toEqual({})
  })

  it('rejeita pesquisa com 1 letra, anos fora do intervalo e intervalo invertido', () => {
    expect(validateFilters({ ...base, search: 'a' }).search).toBeTruthy()
    expect(validateFilters({ ...base, yearFrom: '1900' }).yearFrom).toBeTruthy()
    expect(validateFilters({ ...base, yearFrom: '2022', yearTo: '2020' }).yearTo).toBeTruthy()
  })
})

describe('storage', () => {
  const memory = () => {
    const data = new Map()
    return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) }
  }

  it('grava e lê', () => {
    const store = memory()
    saveJson('k', [1], store)
    expect(loadJson('k', [], Array.isArray, store)).toEqual([1])
  })

  it('usa o valor por omissão se os dados estiverem corrompidos ou inválidos', () => {
    const store = memory()
    store.setItem('k', '{partido')
    expect(loadJson('k', [], Array.isArray, store)).toEqual([])
    store.setItem('k', '{"a":1}')
    expect(loadJson('k', [], Array.isArray, store)).toEqual([])
  })
})
