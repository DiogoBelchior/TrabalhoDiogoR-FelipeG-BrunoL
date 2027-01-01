import { useEffect, useState } from 'react'
import { loadJson, saveJson } from '../utils/storage.js'

// useState que restaura o valor do localStorage no arranque e o grava a cada alteração.
export function usePersistentState(key, fallback, isValid) {
  const [value, setValue] = useState(() => loadJson(key, fallback, isValid))

  useEffect(() => {
    saveJson(key, value)
  }, [key, value])

  return [value, setValue]
}
