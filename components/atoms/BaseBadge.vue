<script setup lang="ts">
import { computed } from 'vue'

type BadgeVariant = 'discount' | 'new' | 'bestseller' | 'instock' | 'default' | 'accent' | 'danger' | 'dark'
type BadgeShape = 'pill' | 'circle' | 'square'

const props = withDefaults(
  defineProps<{
    variant?: BadgeVariant
    shape?: BadgeShape
    size?: 'sm' | 'md'
  }>(),
  {
    variant: 'default',
    shape: 'pill',
    size: 'sm'
  }
)

const variantClasses = computed(() => {
  switch (props.variant) {
    case 'discount':
    case 'accent':
      return 'bg-[#FFD400] text-[#111111]'
    case 'danger':
      return 'bg-[#D92027] text-white'
    case 'new':
    case 'dark':
    case 'bestseller':
      return 'bg-[#111111] text-white'
    case 'instock':
      return 'bg-emerald-50 text-emerald-700 border border-emerald-200'
    case 'default':
    default:
      return 'bg-[#F5F5F5] text-[#111111] border border-[#E5E5E5]'
  }
})

const shapeClasses = computed(() => {
  if (props.shape === 'circle') {
    return props.size === 'md'
      ? 'w-12 h-12 rounded-full text-[11px] leading-tight text-center'
      : 'w-10 h-10 rounded-full text-[10px] leading-tight text-center'
  }
  if (props.shape === 'square') {
    return props.size === 'md' ? 'px-2.5 py-1 rounded text-xs' : 'px-2 py-0.5 rounded text-[10px]'
  }
  return props.size === 'md' ? 'px-3 py-1 rounded-full text-xs' : 'px-2.5 py-0.5 rounded-full text-[10px]'
})
</script>

<template>
  <span
    :class="[
      'inline-flex items-center justify-center font-bold uppercase tracking-wide whitespace-nowrap select-none',
      variantClasses,
      shapeClasses
    ]"
  >
    <slot />
  </span>
</template>
