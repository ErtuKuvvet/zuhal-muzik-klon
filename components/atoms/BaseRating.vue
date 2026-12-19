<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    value: number
    max?: number
    size?: 'sm' | 'md'
    showValue?: boolean
    reviewCount?: number
  }>(),
  {
    max: 5,
    size: 'sm',
    showValue: false,
    reviewCount: undefined
  }
)

const clamped = computed(() => Math.min(props.max, Math.max(0, props.value)))
const starSize = computed(() => (props.size === 'md' ? 16 : 13))
const formattedValue = computed(() => clamped.value.toFixed(1))

function isStarFilled(index: number): boolean {
  return index <= Math.round(clamped.value)
}
</script>

<template>
  <div class="inline-flex items-center gap-1" :aria-label="`${formattedValue} / ${max} yıldız`">
    <div class="inline-flex items-center gap-0.5">
      <svg
        v-for="i in max"
        :key="i"
        :width="starSize"
        :height="starSize"
        viewBox="0 0 24 24"
        :class="isStarFilled(i) ? 'text-[#FFD400]' : 'text-[#E5E5E5]'"
        fill="currentColor"
        aria-hidden="true"
      >
        <polygon points="12 2.5 15 8.8 22 9.7 16.9 14.5 18.2 21.4 12 18 5.8 21.4 7.1 14.5 2 9.7 9 8.8 12 2.5" />
      </svg>
    </div>
    <span v-if="showValue" class="text-xs font-semibold text-[#111111]">
      {{ formattedValue }}
    </span>
    <span v-if="reviewCount !== undefined" class="text-[11px] text-[#888888]">
      ({{ reviewCount }})
    </span>
  </div>
</template>
