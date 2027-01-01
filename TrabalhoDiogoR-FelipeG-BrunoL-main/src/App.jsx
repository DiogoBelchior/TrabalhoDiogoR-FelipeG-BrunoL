import { useCallback, useMemo, useState } from 'react'
import { API_LIMIT } from './api/carsApi.js'
import CarCard from './components/CarCard.jsx'
import Pagination, { PAGE_SIZES } from './components/Pagination.jsx'
import SearchForm from './components/SearchForm.jsx'
import { useCars } from './hooks/useCars.js'
import { usePersistentState } from './hooks/usePersistentState.js'
import { formatNumber } from './utils/format.js'
import { paginate, sortCars } from './utils/list.js'
import { validateFilters } from './utils/validation.js'

const DEFAULT_FILTERS = { search: '', fuel: '', yearFrom: '', yearTo: '', sort: 'year', order: 'desc' }

const isFilters = (value) =>
  Object.keys(DEFAULT_FILTERS).every((key) => typeof value[key] === 'string') &&
  Object.keys(validateFilters(value)).length === 0
const isFavorites = (value) => Array.isArray(value) && value.every((car) => typeof car?.id === 'string')
const isPageSize = (value) => PAGE_SIZES.includes(value)

export default function App() {
  const [filters, setFilters] = usePersistentState('carros:filtros', DEFAULT_FILTERS, isFilters)
  const [favorites, setFavorites] = usePersistentState('carros:favoritos', [], isFavorites)
  const [pageSize, setPageSize] = usePersistentState('carros:porPagina', PAGE_SIZES[0], isPageSize)
  const [page, setPage] = useState(1)
  const [view, setView] = useState('results')
  const { status, cars, total, error, retry } = useCars(filters)

  const applyFilters = useCallback(
    (next) => {
      setFilters(next)
      setPage(1)
      setView('results')
    },
    [setFilters],
  )

  const source = view === 'favorites' ? favorites : cars
  const sorted = useMemo(
    () => sortCars(source, filters.sort, filters.order),
    [source, filters.sort, filters.order],
  )
  const current = paginate(sorted, page, pageSize)
  const favoriteIds = useMemo(() => new Set(favorites.map((car) => car.id)), [favorites])

  const toggleFavorite = (car) =>
    setFavorites((list) =>
      list.some((item) => item.id === car.id) ? list.filter((item) => item.id !== car.id) : [...list, car],
    )

  const showView = (next) => {
    setView(next)
    setPage(1)
  }

  const statusText = () => {
    if (view === 'favorites') {
      return favorites.length ? `${favorites.length} favorito(s).` : 'Ainda não tens favoritos.'
    }
    if (status === 'loading') return 'A carregar…'
    if (status === 'error') return error
    if (status === 'empty') return 'Sem resultados. Experimenta outros filtros.'
    if (total > API_LIMIT) {
      return `${formatNumber(total)} registos encontrados; a mostrar os primeiros ${cars.length} pela ordem escolhida.`
    }
    return `${formatNumber(total)} registo(s) encontrado(s).`
  }

  const showList = view === 'favorites' ? favorites.length > 0 : status === 'success'
  const isError = view === 'results' && status === 'error'

  return (
    <main>
      <header>
        <h1>Pesquisa de Carros</h1>
        <p>Consumos e características de veículos vendidos nos EUA.</p>
      </header>

      <SearchForm initialValues={filters} onApply={applyFilters} />

      <div className="tabs">
        <button type="button" aria-pressed={view === 'results'} onClick={() => showView('results')}>
          Resultados
        </button>
        <button type="button" aria-pressed={view === 'favorites'} onClick={() => showView('favorites')}>
          Favoritos ({favorites.length})
        </button>
      </div>

      <div className={isError ? 'status status-error' : 'status'}>
        <p aria-live="polite">{statusText()}</p>
        {isError && (
          <button type="button" onClick={retry}>
            Tentar de novo
          </button>
        )}
      </div>

      {showList && (
        <>
          <ul className="cards">
            {current.items.map((car) => (
              <CarCard
                key={car.id}
                car={car}
                isFavorite={favoriteIds.has(car.id)}
                onToggleFavorite={toggleFavorite}
              />
            ))}
          </ul>
          <Pagination
            page={current.page}
            totalPages={current.totalPages}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={(size) => {
              setPageSize(size)
              setPage(1)
            }}
          />
        </>
      )}
    </main>
  )
}
