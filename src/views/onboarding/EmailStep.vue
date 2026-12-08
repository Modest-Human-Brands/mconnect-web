<script setup lang="ts">
import { Form, useForm } from 'notform'
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'

import OnboardingShell from '@/components/onboarding/OnboardingShell.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiField from '@/components/ui/UiField.vue'
import { imapFormSchema, SECURITY, type Security } from '@/domain/forms'
import { useAccountsStore } from '@/stores/accounts'
import IconHash from '~icons/lucide/hash'
import IconKey from '~icons/lucide/key-round'
import IconServer from '~icons/lucide/server'
import IconUser from '~icons/lucide/user'

type Provider = 'google' | 'microsoft' | 'imap'

const TABS: { key: Provider; label: string }[] = [
  { key: 'google', label: 'Google Workspace' },
  { key: 'microsoft', label: 'Microsoft 365' },
  { key: 'imap', label: 'Other (IMAP)' },
]

// The API picks the transport from the port, so the security choice sets a matching default port.
const DEFAULT_PORT = {
  imap: { 'SSL/TLS': 993, STARTTLS: 143 },
  smtp: { 'SSL/TLS': 465, STARTTLS: 587 },
} as const

const router = useRouter()
const accounts = useAccountsStore()

const tab = ref<Provider>('imap')
const notForm = useForm({
  schema: imapFormSchema,
  initialValues: {
    imapHost: '',
    imapPort: 993,
    imapSecurity: 'SSL/TLS',
    smtpHost: '',
    smtpPort: 587,
    smtpSecurity: 'STARTTLS',
    user: '',
    pass: '',
  },
})
const form = notForm.values

watch(
  () => form.imapSecurity,
  (value, previous) => {
    if (form.imapPort === DEFAULT_PORT.imap[previous]) form.imapPort = DEFAULT_PORT.imap[value]
  },
)
watch(
  () => form.smtpSecurity,
  (value, previous) => {
    if (form.smtpPort === DEFAULT_PORT.smtp[previous]) form.smtpPort = DEFAULT_PORT.smtp[value]
  },
)

const valid = computed(() => imapFormSchema.safeParse(form).success)

function asSecurity(value: string | number): Security {
  return value === 'STARTTLS' ? 'STARTTLS' : 'SSL/TLS'
}

async function submit() {
  const checked = await notForm.validate()
  if (checked.issues) return
  const user = form.user.trim()
  const ok = await accounts.addImap({
    fromName: user.split('@')[0] || user,
    fromEmail: user,
    imapHost: form.imapHost.trim(),
    imapPort: form.imapPort,
    smtpHost: form.smtpHost.trim(),
    smtpPort: form.smtpPort,
    user,
    pass: form.pass,
  })
  if (ok) await router.push('/onboarding/done')
}
</script>

<template>
  <OnboardingShell
    :step="3"
    title="Set up your email"
    subtitle="Enter your mail server details. Google and Microsoft accounts use secure sign-in instead of a password."
  >
    <div class="flex flex-wrap gap-2" role="tablist" aria-label="Email provider">
      <button
        v-for="item in TABS"
        :key="item.key"
        type="button"
        role="tab"
        :aria-selected="tab === item.key"
        class="h-8 rounded-full border px-3 text-xs font-medium outline-none focus-visible:shadow-focus-ring"
        :class="
          tab === item.key
            ? 'border-white bg-white text-canvas'
            : 'border-line text-white hover:bg-raised'
        "
        @click="tab = item.key"
      >
        {{ item.label }}
      </button>
    </div>

    <template v-if="tab === 'imap'">
      <Form :form="notForm" class="flex flex-col gap-5" @submit.prevent="submit">
        <section class="flex flex-col gap-1">
          <h2 class="eyebrow pb-1">Incoming mail (IMAP)</h2>
          <UiField
            v-model="form.imapHost"
            row
            :icon="IconServer"
            label="IMAP server"
            placeholder="imap.example.com"
          />
          <UiField
            :model-value="form.imapPort"
            row
            :icon="IconHash"
            label="Port"
            type="number"
            @update:model-value="form.imapPort = Number($event)"
          />
          <UiField
            :model-value="form.imapSecurity"
            row
            :icon="IconKey"
            label="Security"
            :options="SECURITY"
            @update:model-value="form.imapSecurity = asSecurity($event)"
          />
        </section>

        <section class="flex flex-col gap-1">
          <h2 class="eyebrow pb-1">Outgoing mail (SMTP)</h2>
          <UiField
            v-model="form.smtpHost"
            row
            :icon="IconServer"
            label="SMTP server"
            placeholder="smtp.example.com"
          />
          <UiField
            :model-value="form.smtpPort"
            row
            :icon="IconHash"
            label="Port"
            type="number"
            @update:model-value="form.smtpPort = Number($event)"
          />
          <UiField
            :model-value="form.smtpSecurity"
            row
            :icon="IconKey"
            label="Security"
            :options="SECURITY"
            @update:model-value="form.smtpSecurity = asSecurity($event)"
          />
        </section>

        <section class="flex flex-col gap-1">
          <h2 class="eyebrow pb-1">Sign in</h2>
          <UiField
            v-model="form.user"
            row
            :icon="IconUser"
            label="Username"
            placeholder="you@example.com"
          />
          <UiField v-model="form.pass" row :icon="IconKey" label="App password" type="password" />
        </section>

        <p class="rounded-lg border border-dashed border-line p-4 text-xs text-muted">
          Credentials are stored encrypted and only used to sync mail. We test the connection before
          saving. Calls and meetings need no setup.
        </p>
        <p v-if="accounts.error" class="text-sm text-alert-400" role="alert">
          {{ accounts.error }}
        </p>

        <div class="flex items-center justify-between">
          <UiButton variant="ghost" @click="router.push('/onboarding')">Back</UiButton>
          <UiButton type="submit" :disabled="!valid || accounts.busy">
            {{ accounts.busy ? 'Testing…' : 'Test and connect' }}
          </UiButton>
        </div>
      </Form>
    </template>

    <template v-else>
      <p class="rounded-lg border border-dashed border-line p-4 text-xs text-muted">
        You will sign in with {{ tab === 'google' ? 'Google' : 'Microsoft' }} and approve access to
        your mailbox. No password is shared with MConnect.
      </p>
      <p v-if="accounts.error" class="text-sm text-alert-400" role="alert">{{ accounts.error }}</p>
      <div class="flex items-center justify-between">
        <UiButton variant="ghost" @click="router.push('/onboarding')">Back</UiButton>
        <UiButton
          :disabled="accounts.busy"
          @click="accounts.connectOAuth(tab as 'google' | 'microsoft', '/onboarding/done')"
        >
          Continue with {{ tab === 'google' ? 'Google' : 'Microsoft' }}
        </UiButton>
      </div>
    </template>
  </OnboardingShell>
</template>