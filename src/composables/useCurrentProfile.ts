import { ref } from 'vue'

import { verifyAccess, type Profile } from '@/api/accounts'
import { config } from '@/config'

let pending: Promise<Profile | null> | undefined

/** Who the saved details belong to, asked once per page load; null while unknown or on failure. */
export function useCurrentProfile() {
  const profile = ref<Profile | null>(null)
  pending ??= verifyAccess({
    organizationId: config.organizationId,
    userId: config.userId,
    apiKey: config.apiKey,
  }).catch(() => null)
  void pending.then((value) => (profile.value = value))
  return profile
}