import { FetchError, ofetch, type FetchOptions } from 'ofetch'
import { config } from '@/config'

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

/**
 * The one HTTP client for the MConnect API. The base URL is read on every request because the
 * runtime config can change after the module loads. ofetch's default retry (one retry, GET/HEAD
 * only) is kept on purpose: an explicit `retry` would also repeat POSTs such as sending an email.
 */
export const api = ofetch.create({
  timeout: 30_000,
  onRequest({ options }) {
    options.baseURL ??= `${config.apiBaseUrl.replace(/\/$/, '')}/api`
  },
  onRequestError({ error }) {
    // Callers tell a cancelled request apart by its DOMException, so let it through unwrapped.
    if (error.name === 'AbortError' || error.name === 'TimeoutError') throw error
  },
})

/** Turns an ofetch error into an ApiError whose message is fit to show in the UI. */
export function toApiError(error: unknown, fallback: string): unknown {
  if (!(error instanceof FetchError)) return error
  const status = error.status ?? 0
  const body = error.data as { message?: string; statusMessage?: string } | undefined
  const detail = typeof body === 'object' && body ? body.message || body.statusMessage : ''
  return new ApiError(detail || `${fallback} (${status})`, status)
}

/** Calls the API and maps failures to ApiError with the given fallback message. */
export async function request<T>(
  path: string,
  options: FetchOptions<'json'>,
  fallback: string,
): Promise<T> {
  try {
    return await api<T>(path, options)
  } catch (error) {
    throw toApiError(error, fallback)
  }
}