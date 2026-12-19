<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    size?: 'sm' | 'md' | 'lg'
    color?: 'primary' | 'accent' | 'white'
    label?: string
  }>(),
  {
    size: 'md',
    color: 'primary',
    label: 'Yükleniyor...'
  }
)

const sizeClasses = computed(() => {
  switch (props.size) {
    case 'sm':
      return 'w-4 h-4'
    case 'lg':
      return 'w-10 h-10'
    case 'md':
    default:
      return 'w-6 h-6'
  }
})

const colorClasses = computed(() => {
  switch (props.color) {
    case 'accent':
      return 'text-[#FFD400]'
    case 'white':
      return 'text-white'
    case 'primary':
    default:
      return 'text-[#111111]'
  }
})
</script>

<template>
  <span role="status" :aria-label="label" class="inline-flex items-center justify-center">
    <svg
      :class="['animate-spin', sizeClasses, colorClasses]"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle
        class="opacity-20"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        stroke-width="3"
      />
      <path
        class="opacity-90"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
    <span class="sr-only">{{ label }}</span>
  </span>
</template>
