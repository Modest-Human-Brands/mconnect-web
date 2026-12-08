import { z } from 'zod'

const required = (message: string) => z.string().refine((value) => value.trim() !== '', message)

export const accessFormSchema = z.object({
  organizationId: required('Enter your organization ID'),
  userId: required('Enter your user ID'),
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