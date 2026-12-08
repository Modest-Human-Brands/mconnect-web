import { FetchError, type FetchOptions } from 'ofetch'
import { api, ApiError, request, toApiError } from '@/api/client'
import { authHeaders, type Access } from '@/api/mconnect'

/** Who the API says is calling: the answer of `GET /api/access`, the same in every service. */
export interface Profile {
  organization: { id: string; slug: string }
  /** The Organization Member; `userId` is the Notion User page it links to. */
  member: { id: string; userId: string | null; name: string | null; role: string | null }
  role: 'client' | 'team'
}

export type EmailProvider = 'google' | 'microsoft' | 'imap'

export interface EmailAccount {
  id: string
  provider: EmailProvider
  /** Mailbox address, e.g. contact@company.com. */
  address: string
  status: 'connected' | 'error'
  detail?: string
}

export interface ImapAccountInput {
  fromName: string
  fromEmail: string
  imapHost: string
  imapPort: number
  smtpHost: string
  smtpPort: number
  user: string
  pass: string
}

const ACCOUNTS = '/email/accounts'

function call<T>(path: string, options: FetchOptions<'json'>, fallback: string): Promise<T> {
  return request<T>(`${ACCOUNTS}${path}`, { ...options, headers: authHeaders() }, fallback)
}

/**
 * Checks the details against `GET /api/access` before they are saved. Uses the values passed in,
 * not the saved config, and fails with a message fit to show under the form.
 */
export async function verifyAccess(access: Access): Promise<Profile> {
  const headers = authHeaders(access)
  try {
    return await api<Profile>('/access', { headers })
  } catch (error) {
    if (!(error instanceof FetchError)) throw error
    if (!error.response) {
      throw new ApiError(
        'Could not reach the MConnect API. Check your connection and try again.',
        0,
      )
    }
    if (error.status === 401) throw new ApiError('That API key was not accepted.', 401)
    if (error.status === 503) throw new ApiError('The API has no key configured yet.', 503)
    throw toApiError(error, 'Could not verify these details')
  }
}

export async function listAccounts(): Promise<EmailAccount[]> {
  return call('', {}, 'Failed to load accounts')
}

/** The backend verifies the credentials (IMAP login and SMTP handshake) before saving. */
export async function connectImap(input: ImapAccountInput): Promise<EmailAccount> {
  return call('/imap', { method: 'POST', body: input }, 'Could not connect the mailbox')
}

/** Returns the provider consent URL; the backend handles the callback and redirects back here. */
export async function startOAuth(
  provider: 'google' | 'microsoft',
  redirectPath: string,
): Promise<string> {
  // The API only accepts a relative path or a URL on its own origin.
  const data = await call<{ url: string }>(
    `/oauth/${provider}/start`,
    { query: { redirect: redirectPath } },
    'Could not start sign-in',
  )
  return data.url
}

export async function disconnectAccount(id: string): Promise<void> {
  await call(`/${encodeURIComponent(id)}`, { method: 'DELETE' }, 'Could not disconnect')
}