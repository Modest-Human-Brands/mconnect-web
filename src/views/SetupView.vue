<script setup lang="ts">
import { Form, useForm } from 'notform'
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import IconHash from '~icons/lucide/hash'
import IconKey from '~icons/lucide/key-round'
import IconUser from '~icons/lucide/user'

import { verifyAccess } from '@/api/accounts'
import { config, saveAccess } from '@/config'
import { accessFormSchema } from '@/domain/forms'

const router = useRouter()

const form = useForm({
  schema: accessFormSchema,
  initialValues: {
    organizationId: config.organizationId ?? '',
    userId: config.userId ?? '',
    apiKey: config.apiKey ?? '',
  },
})
const busy = ref(false)
const serverError = ref('')

const fields = [
  {
    key: 'organizationId',
    label: 'Organization ID',
    icon: IconHash,
    placeholder: 'modest-human-brands',
    autocomplete: 'organization',
  },
  {
    key: 'userId',
    label: 'User ID',
    icon: IconUser,
    placeholder: 'Your user id',
    autocomplete: 'username',
  },
  {
    key: 'apiKey',
    label: 'API key',
    icon: IconKey,
    placeholder: '••••••••••••',
    autocomplete: 'current-password',
    type: 'password',
  },
] as const

type Key = (typeof fields)[number]['key']

/** Continue stays off until all three details are typed. */
const ready = computed(() => fields.every(({ key }) => form.values[key].trim() !== ''))
const errorOf = (key: Key) => form.field(key).errors[0]?.message

// Once a submit showed errors, they follow the typing.
watch(
  () => ({ ...form.values }),
  () => {
    if (form.errors.length) void form.validate()
  },
)

async function connect() {
  serverError.value = ''
  if ((await form.validate()).issues) return
  const access = {
    organizationId: form.values.organizationId.trim(),
    userId: form.values.userId.trim(),
    apiKey: form.values.apiKey.trim(),
  }
  busy.value = true
  try {
    await verifyAccess(access)
    saveAccess(access)
    await router.push('/')
  } catch (error) {
    serverError.value =
      error instanceof Error ? error.message : 'Could not reach MConnect. Try again in a moment.'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <main class="grid min-h-full place-items-center bg-canvas p-4">
    <Form
      :form="form"
      class="flex w-full max-w-md flex-col gap-5 rounded-2xl bg-raised p-6"
      aria-labelledby="connect-title"
      novalidate
      @submit.prevent="connect"
    >
      <div class="flex items-center gap-2 text-sm font-medium text-white">
        <span
          class="grid size-6 place-items-center rounded bg-white text-xs font-bold text-canvas"
          aria-hidden="true"
        >
          M
        </span>
        MConnect
      </div>

      <h1 id="connect-title" class="text-lg font-medium text-white">Connect to MConnect</h1>
      <p class="text-sm text-muted">
        The organization scopes what you see. The API key grants access. Details stay in this
        browser.
      </p>

      <div>
        <div v-for="field in fields" :key="field.key">
          <label class="flex items-center gap-3 border-b border-white/10 py-4">
            <span class="flex w-36 shrink-0 items-center gap-2 text-sm text-muted">
              <component :is="field.icon" class="size-4 opacity-70" aria-hidden="true" />
              {{ field.label }}
            </span>
            <input
              v-model="form.values[field.key]"
              :type="'type' in field ? field.type : 'text'"
              :placeholder="field.placeholder"
              :autocomplete="field.autocomplete"
              autocapitalize="off"
              spellcheck="false"
              :aria-invalid="!!errorOf(field.key)"
              class="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-muted"
            />
          </label>
          <p v-if="errorOf(field.key)" role="alert" class="pt-1.5 text-xs text-alert-500">
            {{ errorOf(field.key) }}
          </p>
        </div>
      </div>

      <p v-if="serverError" role="alert" class="text-sm text-alert-500">{{ serverError }}</p>

      <button
        type="submit"
        :disabled="busy || !ready"
        class="h-10 w-full cursor-pointer rounded-md bg-white text-sm font-medium text-canvas disabled:cursor-not-allowed disabled:bg-overlay disabled:text-muted"
      >
        {{ busy ? 'Checking…' : 'Continue' }}
      </button>
    </Form>
  </main>
</template>