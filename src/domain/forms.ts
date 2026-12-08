import { z } from 'zod'

/** A user id is a Notion page id: 32 hex characters, dashes optional. */
export function isNotionPageId(value: string): boolean {
  return /^[\da-f]{32}$/i.test(value.trim().replaceAll('-', ''))
}

const required = (message: string) => z.string().refine((value) => value.trim() !== '', message)

export const accessFormSchema = z.object({
  organizationId: required('Enter your organization ID'),
  userId: required('Enter your user ID').refine(
    isNotionPageId,
    'Enter a valid user ID: 32 characters, dashes optional',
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