<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    name?: string
    initials?: string
    size?: 'sm' | 'md' | 'lg'
    variant?: 'dark' | 'accent' | 'light'
  }>(),
  {
    name: '',
    initials: '',
    size: 'md',
    variant: 'dark'
  }
)

const displayInitials = computed(() => {
  if (props.initials.trim()) {
    return props.initials.trim().slice(0, 2).toLocaleUpperCase('tr-TR')
  }
  const parts = props.name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
  if (parts.length === 0) {
    return '?'
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toLocaleUpperCase('tr-TR')
  }
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toLocaleUpperCase('tr-TR')
})

const sizeClasses = computed(() => {
  switch (props.size) {
    case 'sm':
      return 'w-8 h-8 text-xs'
    case 'lg':
      return 'w-14 h-14 text-lg'
    case 'md':
    default:
      return 'w-10 h-10 text-sm'
  }
})

const variantClasses = computed(() => {
  switch (props.variant) {
    case 'accent':
      return 'bg-[#FFD400] text-[#111111]'
    case 'light':
      return 'bg-[#F5F5F5] text-[#111111] border border-[#E5E5E5]'
    case 'dark':
    default:
      return 'bg-[#111111] text-white'
  }
})
</script>

<template>
  <span
    :class="[
      'inline-flex items-center justify-center rounded-full font-bold shrink-0 select-none',
      sizeClasses,
      variantClasses
    ]"
    :aria-label="name || displayInitials"
  >
    {{ displayInitials }}
  </span>
</template>
