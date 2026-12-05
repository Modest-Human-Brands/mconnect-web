<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'

import WizardShell from '@/components/layout/WizardShell.vue'
import UiAvatar from '@/components/ui/UiAvatar.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiField from '@/components/ui/UiField.vue'
import ClientPreviewCard from '@/components/wizard/ClientPreviewCard.vue'
import { STAGES } from '@/domain/crm'
import {
  CLIENT_STEPS,
  SOURCE_LABEL,
  useClientWizardStore,
  type ClientSource,
} from '@/stores/clientWizard'
import { useCrmStore } from '@/stores/crm'
import IconBuilding from '~icons/lucide/building-2'
import IconFolder from '~icons/lucide/folder'
import IconHash from '~icons/lucide/hash'
import IconRupee from '~icons/lucide/indian-rupee'
import IconMail from '~icons/lucide/mail'
import IconMapPin from '~icons/lucide/map-pin'
import IconPhone from '~icons/lucide/phone'
import IconTag from '~icons/lucide/tag'
import IconUser from '~icons/lucide/user'

const router = useRouter()
const wizard = useClientWizardStore()
const crm = useCrmStore()
const form = wizard.form

const SOURCES = Object.entries(SOURCE_LABEL) as [ClientSource, string][]

function setSource(label: string | number) {
  wizard.source = SOURCES.find(([, text]) => text === label)?.[0] ?? 'manual'
}

const fromEmail = computed(() => wizard.source === 'email')
const senders = computed(() => {
  const seen = new Map<string, string>()
  for (const m of crm.messages) {
    if (m.senderEmail && !seen.has(m.senderEmail)) seen.set(m.senderEmail, m.senderName)
  }
  return [...seen].map(([email, name]) => ({ email, name }))
})
const senderLabels = computed(() => senders.value.map((s) => `${s.name} <${s.email}>`))

function pickSender(label: string | number) {
  const sender = senders.value.find((s) => `${s.name} <${s.email}>` === label)
  if (!sender) return
  form.contact = sender.name
  form.email = sender.email
}

const reachable = computed(() => Boolean(form.email.trim() || form.phone.trim()))
const valid = computed(() =>
  Boolean(form.company.trim() && form.contact.trim() && form.city.trim() && reachable.value),
)
const note = computed(() =>
  valid.value ? 'Nothing is saved until you add the client.' : 'Fill company, contact and city.',
)
</script>

<template>
  <WizardShell
    :steps="CLIENT_STEPS"
    :step="1"
    title="Client details"
    subtitle="The client card on the right fills as you type."
    preview-label="Live preview · New client"
    exit-to="/clients"
    :on-cancel="wizard.reset"
  >
    <section class="flex flex-col">
      <h2 class="pb-2 text-xs text-muted">Client</h2>
      <UiField
        v-if="fromEmail"
        row
        :icon="IconMail"
        :model-value="'Pick a sender…'"
        label="Sender"
        :options="['Pick a sender…', ...senderLabels]"
        @update:model-value="pickSender"
      />
      <UiField
        row
        :icon="IconHash"
        model-value=""
        label="Client id"
        placeholder="Assigned on save"
        suffix="Auto"
        readonly
      />
      <UiField
        v-model="form.company"
        row
        :icon="IconBuilding"
        label="Company"
        placeholder="Lotus Interiors"
      />
      <UiField
        v-model="form.contact"
        row
        :icon="IconUser"
        label="Contact"
        placeholder="Anita Rao"
      />
      <UiField
        row
        :icon="IconTag"
        :model-value="SOURCE_LABEL[wizard.source]"
        label="Source"
        :options="Object.values(SOURCE_LABEL)"
        @update:model-value="setSource"
      />
      <UiField v-model="form.city" row :icon="IconMapPin" label="City" placeholder="Pune" />
      <UiField
        v-model="form.email"
        row
        :icon="IconMail"
        label="Email"
        type="email"
        placeholder="anita@lotus.in"
      />
      <UiField
        v-model="form.phone"
        row
        :icon="IconPhone"
        label="Phone"
        type="tel"
        placeholder="+91 98765 43210"
      />
      <p v-if="!reachable" class="pt-2 text-xs text-muted">
        Add an email address or a phone number.
      </p>
    </section>

    <section class="flex flex-col">
      <h2 class="pb-2 text-xs text-muted">Deal</h2>
      <UiField
        v-model="form.project"
        row
        :icon="IconFolder"
        label="Project"
        placeholder="Brand film"
      />
      <UiField v-model="form.stage" row :icon="IconTag" label="Stage" :options="STAGES" />
      <UiField v-model="form.value" row :icon="IconRupee" label="Value" placeholder="Rs 2,40,000" />
      <p class="pt-2 text-xs text-muted">The project is saved as a tag. Value is not saved yet.</p>
    </section>

    <section class="flex flex-col gap-2">
      <h2 class="text-xs text-muted">Owner</h2>
      <p class="text-sm font-medium text-body">Team member</p>
      <div class="flex h-12 items-center gap-2 rounded-md border border-primary-400 bg-raised px-2">
        <p class="flex w-40 shrink-0 items-center gap-2 text-sm text-muted">
          <IconUser class="size-4 opacity-60" aria-hidden="true" />
          Owner
        </p>
        <UiAvatar label="ME" size="sm" />
        <div class="min-w-0 flex-1">
          <p class="truncate text-sm font-medium text-white">You</p>
          <p class="truncate text-xs text-muted">The signed-in team member. Not saved yet.</p>
        </div>
      </div>
    </section>

    <template #note>{{ note }}</template>
    <template #actions>
      <UiButton variant="ghost" @click="router.push(CLIENT_STEPS[0].path)">Back</UiButton>
      <UiButton :disabled="!valid" @click="router.push(CLIENT_STEPS[2].path)">Review</UiButton>
    </template>
    <template #preview>
      <ClientPreviewCard
        :company="form.company"
        :contact="form.contact"
        :city="form.city"
        :stage="form.stage"
        :project="form.project"
        :value="form.value"
      />
    </template>
  </WizardShell>
</template>