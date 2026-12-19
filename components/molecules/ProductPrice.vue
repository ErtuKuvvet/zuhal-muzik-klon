<script setup lang="ts">
import { computed } from 'vue'
import BasePrice from '../atoms/BasePrice.vue'
import BaseBadge from '../atoms/BaseBadge.vue'

const props = withDefaults(
  defineProps<{
    price: number
    originalPrice?: number | null
    discountPercent?: number
    size?: 'sm' | 'md' | 'lg'
    showBadge?: boolean
  }>(),
  {
    originalPrice: null,
    discountPercent: 0,
    size: 'md',
    showBadge: true
  }
)

const hasDiscount = computed(
  () => props.originalPrice !== null && props.originalPrice > props.price
)

const computedPercent = computed(() => {
  if (props.discountPercent > 0) {
    return Math.round(props.discountPercent)
  }
  if (hasDiscount.value && props.originalPrice) {
    return Math.round(((props.originalPrice - props.price) / props.originalPrice) * 100)
  }
  return 0
})
</script>

<template>
  <div class="inline-flex flex-wrap items-center gap-2">
    <BasePrice
      :amount="price"
      :variant="size === 'lg' ? 'lg' : hasDiscount ? 'sale' : 'default'"
      :class="size === 'lg' && hasDiscount ? '!text-[#D92027]' : ''"
    />
    <BasePrice
      v-if="hasDiscount && originalPrice !== null"
      :amount="originalPrice"
      variant="strikethrough"
    />
    <BaseBadge
      v-if="showBadge && hasDiscount && computedPercent > 0"
      variant="discount"
      shape="square"
      size="sm"
    >
      %{{ computedPercent }} İNDİRİM
    </BaseBadge>
  </div>
</template>
