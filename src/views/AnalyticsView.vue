<script setup lang="ts">
import { computed, onMounted } from 'vue'

import AppTopBar from '@/components/layout/AppTopBar.vue'
import { STAGES, boardStats } from '@/domain/crm'
import { useCrmStore } from '@/stores/crm'

const crm = useCrmStore()
onMounted(() => {
  void crm.loadContacts()
  void crm.loadMessages()
})

const stats = computed(() => [
  { label: 'Clients', value: String(crm.contacts.length) },
  ...boardStats(crm.contacts),
  { label: 'Emails', value: String(crm.messages.length) },
])
const stages = computed(() => {
  const counts = STAGES.map((stage) => ({ stage, count: crm.byStage(stage).length }))
  const top = Math.max(1, ...counts.map((s) => s.count))
  return counts.map((s) => ({ ...s, width: `${(s.count / top) * 100}%` }))
})
</script>

<template>
  <div class="flex h-full min-h-0 flex-col bg-canvas">
    <AppTopBar />

    <main class="no-scrollbar min-h-0 flex-1 overflow-y-auto px-8 pb-8">
      <h1 class="text-lg font-medium text-white">Analytics</h1>
      <p class="text-xs text-muted">Clients and replies, from the loaded CRM data.</p>

      <p v-if="crm.contactsError" class="mt-4 text-sm text-alert-400" role="alert">
        {{ crm.contactsError }}
      </p>

      <dl class="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-6">
        <div
          v-for="stat in stats"
          :key="stat.label"
          class="rounded-lg border border-line bg-raised p-4"
        >
          <dt class="text-xs text-muted">{{ stat.label }}</dt>
          <dd class="mt-1 text-xl font-medium text-white">{{ stat.value }}</dd>
        </div>
      </dl>

      <section
        class="mt-6 rounded-lg border border-line bg-raised p-4"
        aria-label="Clients by stage"
      >
        <h2 class="text-sm font-medium text-white">Clients by stage</h2>
        <ul class="mt-3 flex flex-col gap-2">
          <li v-for="s in stages" :key="s.stage" class="flex items-center gap-3 text-sm">
            <span class="w-24 shrink-0 text-muted">{{ s.stage }}</span>
            <span class="h-2 flex-1 rounded-full bg-overlay">
              <span class="block h-2 rounded-full bg-primary" :style="{ width: s.width }" />
            </span>
            <span class="w-8 text-right text-white">{{ s.count }}</span>
          </li>
        </ul>
      </section>
    </main>
  </div>
</template>