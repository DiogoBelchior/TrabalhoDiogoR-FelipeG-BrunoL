// localStorage com proteção contra dados corrompidos ou armazenamento bloqueado.
export function loadJson(key, fallback, isValid, store = globalThis.localStorage) {
  try {
    const value = JSON.parse(store.getItem(key))
    return value !== null && isValid(value) ? value : fallback
  } catch {
    return fallback
  }
}

export function saveJson(key, value, store = globalThis.localStorage) {
  try {
    store.setItem(key, JSON.stringify(value))
  } catch {
    // quota cheia ou modo privado: a aplicação continua a funcionar sem guardar
  }
}
