import { FetchError } from 'ofetch'
import { api, ApiError, request } from '@/api/client'
import { config } from '@/config'
import type {
  Contact,
  ContactInput,
  ContactSaveResult,
  ContactsResponse,
  EmailMessage,
  EmailTelemetry,
  SendEmailInput,
  SendEmailResult,
} from '@/api/types'
import type {
  PreviewRequestPayload,
  PreviewResponse,
  TemplateListItem,
  TemplateSchema,
} from '@/types/email'

export { ApiError }

/** Who is calling: the API needs the key, the organization and the acting user on every request. */
export interface Access {
  apiKey: string
  organizationId: string
  userId: string
}

export function authHeaders(access: Access = config): Record<string, string> {
  if (!access.apiKey || !access.organizationId || !access.userId) {
    throw new ApiError('Add your organization ID, member ID and API key in Setup first.', 400)
  }
  return {
    'x-api-key': access.apiKey,
    'x-org-id': access.organizationId,
    'x-user-id': access.userId,
  }
}

async function getJson<T>(path: string, fallback: string): Promise<T> {
  return request<T>(path, { headers: authHeaders() }, fallback)
}

export function fetchTemplateList(): Promise<TemplateListItem[]> {
  return getJson('/interaction/email/template', 'Failed to load templates')
}

export function fetchTemplateSchema(id: string): Promise<TemplateSchema> {
  return getJson(
    `/interaction/email/template/${encodeURIComponent(id)}`,
    'Failed to load template schema',
  )
}

export async function renderPreview(
  payload: PreviewRequestPayload,
  signal?: AbortSignal,
): Promise<PreviewResponse> {
  type PreviewBody = { contentHtml?: string; error?: string | { message: string } }
  const errorOf = (body: unknown) => {
    const error = typeof body === 'object' && body ? (body as PreviewBody).error : undefined
    return typeof error === 'object' ? error?.message : error
  }

  let data: PreviewBody | string
  try {
    // JSON is parsed automatically; an HTML body comes back as a string.
    data = await api<PreviewBody | string>('/interaction/email/template/preview', {
      method: 'POST',
      headers: authHeaders(),
      body: payload,
      signal,
    })
  } catch (error) {
    if (!(error instanceof FetchError)) throw error
    const status = error.status ?? 0
    throw new ApiError(
      errorOf(error.data) || error.statusText || `Preview request failed (${status})`,
      status,
    )
  }

  if (typeof data === 'string') return { contentHtml: data }
  const error = errorOf(data)
  if (error) throw new ApiError(error, 200)
  return { contentHtml: data.contentHtml ?? '' }
}

export async function fetchMessages(): Promise<EmailMessage[]> {
  return getJson('/interaction', 'Failed to load the inbox')
}

export function fetchTelemetry(emailId: string): Promise<EmailTelemetry> {
  return getJson(
    `/interaction/email/${encodeURIComponent(emailId)}/telemetry`,
    'Failed to load email activity',
  )
}

export async function fetchContacts(limit = 200): Promise<Contact[]> {
  const data = await request<ContactsResponse>(
    '/contacts',
    { headers: authHeaders(), query: { limit } },
    'Failed to load clients',
  )
  return data.results
}

export async function saveContact(input: ContactInput): Promise<ContactSaveResult> {
  return request(
    '/contacts',
    { method: 'PUT', headers: authHeaders(), body: input },
    'Failed to save the client',
  )
}

export async function sendEmail(input: SendEmailInput): Promise<SendEmailResult> {
  return request(
    '/interaction/email/send',
    { method: 'POST', headers: authHeaders(), body: input },
    'Failed to send the email',
  )
}