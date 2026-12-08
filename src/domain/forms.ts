import { z } from 'zod'

/** The organization ID and the member ID are Notion page IDs: 32 hex characters, dashes optional. */
export function isNotionPageId(value: string): boolean {
  return /^[\da-f]{32}$/i.test(value.trim().replaceAll('-', ''))
}

const required = (message: string) => z.string().refine((value) => value.trim() !== '', message)

export const accessFormSchema = z.object({
  organizationId: required('Enter your organization ID').refine(
    isNotionPageId,
    'Enter a valid organization ID: 32 characters, dashes optional',
  ),
  userId: required('Enter your member ID').refine(
    isNotionPageId,
    'Enter a valid member ID: 32 characters, dashes optional',
  ),
  apiKey: required('Enter your API key'),
})

export const SECURITY = ['SSL/TLS', 'STARTTLS'] as const
export type Security = (typeof SECURITY)[number]

export const imapFormSchema = z.object({
  imapHost: required('Enter the IMAP server.'),
  imapPort: z.number().int().positive(),
  imapSecurity: z.enum(SECURITY),
  smtpHost: required('Enter the SMTP server.'),
  smtpPort: z.number().int().positive(),
  smtpSecurity: z.enum(SECURITY),
  user: required('Enter your username.'),
  pass: z.string().min(1, 'Enter your app password.'),
})