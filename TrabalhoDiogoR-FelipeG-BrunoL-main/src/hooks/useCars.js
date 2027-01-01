import { useCallback, useEffect, useState } from 'react'
import { searchCars } from '../api/carsApi.js'

const INITIAL = { status: 'loading', cars: [], total: 0, error: '' }

export function useCars(criteria) {
  const [state, setState] = useState(INITIAL)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setState({ ...INITIAL })

    searchCars(criteria, { signal: controller.signal })
      .then(({ cars, total }) => {
        if (controller.signal.aborted) return
        setState({ status: cars.length ? 'success' : 'empty', cars, total, error: '' })
      })
      .catch((error) => {
        // um pedido substituído por outro não é um erro; o timeout é
        if (controller.signal.aborted) return
        setState({ ...INITIAL, status: 'error', error: error.message })
      })

    return () => controller.abort()
  }, [criteria, attempt])

  const retry = useCallback(() => setAttempt((n) => n + 1), [])
  return { ...state, retry }
}
