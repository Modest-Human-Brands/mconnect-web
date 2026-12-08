import { describe, expect, it } from 'vite-plus/test'
import { accessFormSchema } from '../forms'

describe('accessFormSchema', () => {
  const id = '307ee3b0-289a-8116-afb0-f6a1795a27a0'

  it('accepts Notion page IDs for the organization and the member', () => {
    expect(
      accessFormSchema.safeParse({ organizationId: id, userId: id, apiKey: 'k' }).success,
    ).toBe(true)
  })

  it('rejects an organization slug and a malformed member ID', () => {
    const result = accessFormSchema.safeParse({
      organizationId: 'modest-human-brands',
      userId: 'u1',
      apiKey: 'k',
    })
    expect(result.error?.issues.map((issue) => issue.message)).toEqual([
      'Enter a valid organization ID: 32 characters, dashes optional',
      'Enter a valid member ID: 32 characters, dashes optional',
    ])
  })
})