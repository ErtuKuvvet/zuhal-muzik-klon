<script setup lang="ts">
export interface SelectOption {
  value: string | number
  label: string
  disabled?: boolean
}

withDefaults(
  defineProps<{
    modelValue?: string | number
    options: SelectOption[]
    placeholder?: string
    error?: string
    disabled?: boolean
    id?: string
    name?: string
  }>(),
  {
    modelValue: '',
    placeholder: '',
    error: '',
    disabled: false,
    id: undefined,
    name: undefined
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

function onChange(event: Event) {
  const target = event.target as HTMLSelectElement
  emit('update:modelValue', target.value)
}
</script>

<template>
  <div class="w-full">
    <div class="relative">
      <select
        :id="id"
        :name="name"
        :value="modelValue"
        :disabled="disabled"
        :aria-invalid="Boolean(error)"
        :class="[
          'w-full appearance-none pl-3.5 pr-9 py-2.5 text-sm text-[#111111] bg-white border rounded transition-colors cursor-pointer focus:outline-none focus:ring-2 disabled:bg-[#F5F5F5] disabled:text-[#888888] disabled:cursor-not-allowed',
          error
            ? 'border-[#D92027] focus:border-[#D92027] focus:ring-[#D92027]/20'
            : 'border-[#E5E5E5] focus:border-[#111111] focus:ring-[#111111]/10'
        ]"
        @change="onChange"
      >
        <option v-if="placeholder" value="" disabled>
          {{ placeholder }}
        </option>
        <option
          v-for="option in options"
          :key="String(option.value)"
          :value="option.value"
          :disabled="option.disabled"
        >
          {{ option.label }}
        </option>
      </select>
      <svg
        class="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#555555]"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <polyline points="6 9 12 15 18 9" />
      </svg>
    </div>
    <p v-if="error" class="mt-1 text-xs font-medium text-[#D92027]">
      {{ error }}
    </p>
  </div>
</template>
