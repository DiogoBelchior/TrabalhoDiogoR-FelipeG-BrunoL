// fetch robusto: timeout, cancelamento, !response.ok e mensagens legíveis.

function httpMessage(status) {
  if (status === 429) return 'Fizeste demasiados pedidos. Espera um pouco e tenta de novo.'
  if (status >= 500) return 'O servidor da API está com problemas. Tenta de novo mais tarde.'
  return `A API recusou o pedido (código ${status}).`
}

function namedError(name, message) {
  const error = new Error(message)
  error.name = name
  return error
}

export async function fetchJson(url, { signal, timeout = 8000, fetchFn = fetch } = {}) {
  const controller = new AbortController()
  let timedOut = false
  const cancel = () => controller.abort()
  if (signal?.aborted) cancel()
  signal?.addEventListener('abort', cancel, { once: true })
  const timer = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, timeout)

  try {
    const response = await fetchFn(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    })
    if (response.status === 404) return null
    if (!response.ok) throw namedError('HttpError', httpMessage(response.status))
    // o timeout continua ativo enquanto o corpo é lido
    return await response.json()
  } catch (error) {
    if (timedOut) throw namedError('TimeoutError', 'A API demorou demasiado a responder.')
    if (error.name === 'AbortError' || error.name === 'HttpError') throw error
    if (error.name === 'SyntaxError') throw namedError('FormatError', 'A API devolveu uma resposta inválida.')
    throw namedError('NetworkError', 'Não foi possível contactar a API. Verifica a ligação à internet.')
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', cancel)
  }
}
