import { FetchError, ofetch, type FetchOptions } from 'ofetch'
import { config } from '@/config'

/** Fired when the API rejects the saved access details. */
export const UNAUTHORIZED_EVENT = 'mconnect:unauthorized'

/** Error codes of the identity headers that mean the saved details are wrong, not the request. */
const ACCESS_CODES = new Set([
  'required',
  'invalid_format',
  'organization_not_found',
  'not_a_member',
])
const ACCESS_FIELDS = new Set(['x-api-key', 'x-org-id', 'x-user-id'])

/** True when the API rejected who is calling (sign out), not what was asked. */
export function isAccessRejected(status: number, data: unknown): boolean {
  if (status === 401) return true
  const error = (data as { data?: { errors?: { field?: string; code?: string }[] } } | null)?.data
    ?.errors?.[0]
  return !!error && ACCESS_FIELDS.has(error.field ?? '') && ACCESS_CODES.has(error.code ?? '')
}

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
  onResponseError({ options, response }) {
    // Only the saved details are signed out, not details being tried on the Setup screen.
    const key = new Headers(options.headers).get('x-api-key')
    if (config.apiKey && key === config.apiKey && isAccessRejected(response.status, response._data))
      window.dispatchEvent(new CustomEvent(UNAUTHORIZED_EVENT))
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