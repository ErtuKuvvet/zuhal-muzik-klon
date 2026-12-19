<script setup lang="ts">
import { computed } from 'vue'

type PriceVariant = 'default' | 'sale' | 'strikethrough' | 'lg'

const props = withDefaults(
  defineProps<{
    amount: number
    variant?: PriceVariant
  }>(),
  {
    variant: 'default'
  }
)

const formatted = computed(() =>
  new Intl.NumberFormat('tr-TR', {
    style: 'currency',
    currency: 'TRY',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
  }).format(props.amount)
)

const variantClasses = computed(() => {
  switch (props.variant) {
    case 'sale':
      return 'text-sm font-bold text-[#D92027]'
    case 'strikethrough':
      return 'text-xs font-medium text-[#888888] line-through'
    case 'lg':
      return 'text-2xl font-extrabold text-[#111111]'
    case 'default':
    default:
      return 'text-sm font-bold text-[#111111]'
  }
})
</script>

<template>
  <span :class="['tabular-nums whitespace-nowrap', variantClasses]">
    {{ formatted }}
  </span>
</template>
