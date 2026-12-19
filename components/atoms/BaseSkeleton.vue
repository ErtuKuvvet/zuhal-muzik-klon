<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    width?: string
    height?: string
    rounded?: 'none' | 'sm' | 'md' | 'lg' | 'full'
  }>(),
  {
    width: '100%',
    height: '16px',
    rounded: 'md'
  }
)

const roundedClass = computed(() => {
  switch (props.rounded) {
    case 'none':
      return 'rounded-none'
    case 'sm':
      return 'rounded-sm'
    case 'lg':
      return 'rounded-lg'
    case 'full':
      return 'rounded-full'
    case 'md':
    default:
      return 'rounded'
  }
})
</script>

<template>
  <div
    aria-hidden="true"
    :class="['animate-pulse bg-[#EAEAEA]', roundedClass]"
    :style="{ width, height }"
  />
</template>
