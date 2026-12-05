<script setup lang="ts">
import { useId, type Component } from 'vue'

import IconChevronDown from '~icons/lucide/chevron-down'

const model = defineModel<string | number>({ default: '' })

withDefaults(
  defineProps<{
    label: string
    placeholder?: string
    suffix?: string
    badge?: string
    readonly?: boolean
    multiline?: boolean
    rows?: number
    type?: 'text' | 'email' | 'tel' | 'date' | 'time' | 'number' | 'password'
    options?: readonly string[]
    error?: string
    autocomplete?: string
    /** Draw the border at rest, for fields sitting on a raised surface. */
    outlined?: boolean
    /** Label beside the value with a divider underneath, as in the wizard forms. */
    row?: boolean
    /** Shown before the label in the row layout. */
    icon?: Component
  }>(),
  { type: 'text', rows: 4 },
)

const id = useId()
</script>

<template>
  <div class="flex min-w-0 flex-col" :class="row ? '' : 'gap-1.5'">
    <div :class="row ? 'flex items-start gap-2 border-b border-white/10 py-0.5' : 'contents'">
      <label
        :for="id"
        class="text-sm"
        :class="
          row ? 'flex w-42 shrink-0 items-center gap-2 py-2 text-muted' : 'font-medium text-body'
        "
      >
        <component
          :is="icon"
          v-if="row && icon"
          class="size-4 shrink-0 opacity-60"
          aria-hidden="true"
        />
        {{ label }}
      </label>
      <div
        class="relative flex items-center gap-2 rounded-md border transition-shadow"
        :class="[
          multiline ? 'items-start py-2' : row ? 'h-9' : 'h-9.5',
          row ? 'min-w-0 flex-1 px-2' : 'px-3',
          error
            ? ['border-alert-500', row ? '' : 'bg-raised']
            : row
              ? ['border-transparent', readonly ? '' : 'focus-within:border-primary-400']
              : readonly
                ? 'border-line bg-transparent'
                : [
                    outlined ? 'border-line' : 'border-transparent',
                    'bg-raised focus-within:border-primary-400 focus-within:shadow-focus-ring',
                  ],
        ]"
      >
        <select
          v-if="options"
          :id="id"
          v-model="model"
          class="min-w-0 flex-1 cursor-pointer appearance-none bg-transparent pr-6 text-sm text-white outline-none"
        >
          <option v-if="placeholder && model === ''" value="" disabled class="bg-raised">
            {{ placeholder }}
          </option>
          <option v-for="option in options" :key="option" :value="option" class="bg-raised">
            {{ option }}
          </option>
        </select>
        <IconChevronDown
          v-if="options"
          class="pointer-events-none absolute right-3 size-4 text-muted"
          aria-hidden="true"
        />
        <textarea
          v-else-if="multiline"
          :id="id"
          v-model="model"
          :rows="rows"
          :placeholder="placeholder"
          :readonly="readonly"
          class="min-w-0 flex-1 resize-y bg-transparent text-sm text-white outline-none placeholder:text-muted"
        />
        <input
          v-else
          :id="id"
          v-model="model"
          :type="type"
          :placeholder="placeholder"
          :readonly="readonly"
          :autocomplete="autocomplete"
          :aria-invalid="error ? true : undefined"
          class="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted"
          :class="readonly ? (row ? 'text-body' : 'text-muted') : 'text-white'"
        />
        <span v-if="suffix" class="shrink-0 text-xs text-subtle">{{ suffix }}</span>
        <span
          v-if="badge"
          class="shrink-0 rounded-xs bg-overlay px-2 py-0.5 text-xs font-medium text-body"
        >
          {{ badge }}
        </span>
      </div>
    </div>
    <p v-if="error" class="text-xs text-alert-400" role="alert">{{ error }}</p>
  </div>
</template>