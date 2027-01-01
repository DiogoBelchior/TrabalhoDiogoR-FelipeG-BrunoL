import { useEffect, useMemo, useRef } from 'react'

// Adia a chamada até passarem `delay` ms sem novas chamadas; cancel() anula a pendente.
export function useDebouncedCallback(callback, delay = 400) {
  const callbackRef = useRef(callback)
  const timerRef = useRef(null)

  useEffect(() => {
    callbackRef.current = callback
  }, [callback])

  const debounced = useMemo(() => {
    const cancel = () => clearTimeout(timerRef.current)
    const run = (...args) => {
      cancel()
      timerRef.current = setTimeout(() => callbackRef.current(...args), delay)
    }
    run.cancel = cancel
    return run
  }, [delay])

  useEffect(() => debounced.cancel, [debounced])

  return debounced
}
