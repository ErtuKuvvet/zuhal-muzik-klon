<script setup lang="ts">
import { computed } from 'vue'
import BaseRating from '../atoms/BaseRating.vue'
import BaseIcon from '../atoms/BaseIcon.vue'

export interface RatingDistribution {
  5: number
  4: number
  3: number
  2: number
  1: number
}

const props = withDefaults(
  defineProps<{
    average: number
    totalReviews: number
    distribution?: Partial<RatingDistribution>
  }>(),
  {
    distribution: undefined
  }
)

const stars: Array<5 | 4 | 3 | 2 | 1> = [5, 4, 3, 2, 1]

const normalizedDistribution = computed<Record<5 | 4 | 3 | 2 | 1, number>>(() => {
  if (props.distribution) {
    return {
      5: props.distribution[5] ?? 0,
      4: props.distribution[4] ?? 0,
      3: props.distribution[3] ?? 0,
      2: props.distribution[2] ?? 0,
      1: props.distribution[1] ?? 0
    }
  }
  const total = Math.max(0, props.totalReviews)
  if (total === 0) {
    return { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 }
  }
  const five = Math.round(total * (props.average >= 4.5 ? 0.68 : 0.48))
  const four = Math.round(total * 0.22)
  const three = Math.round(total * 0.06)
  const two = Math.round(total * 0.02)
  const one = Math.max(0, total - five - four - three - two)
  return { 5: five, 4: four, 3: three, 2: two, 1: one }
})

function barPercent(count: number): number {
  if (props.totalReviews <= 0) {
    return 0
  }
  return Math.min(100, Math.round((count / props.totalReviews) * 100))
}
</script>

<template>
  <div class="flex flex-col sm:flex-row gap-6 p-5 bg-[#F5F5F5] border border-[#E5E5E5] rounded">
    <div class="flex flex-col items-center justify-center sm:min-w-[140px] sm:border-r sm:border-[#E5E5E5] sm:pr-6">
      <span class="text-4xl font-extrabold text-[#111111] tabular-nums">
        {{ average.toFixed(1) }}
      </span>
      <BaseRating :value="average" size="md" class="mt-1.5" />
      <span class="text-xs text-[#888888] mt-1.5">
        {{ totalReviews }} değerlendirme
      </span>
    </div>

    <div class="flex-1 space-y-2 justify-center flex flex-col">
      <div
        v-for="star in stars"
        :key="star"
        class="flex items-center gap-3 text-xs"
      >
        <span class="inline-flex items-center gap-1 w-9 font-semibold text-[#111111]">
          {{ star }}
          <BaseIcon name="star-filled" :size="12" class="text-[#FFD400]" />
        </span>
        <div class="flex-1 h-2 bg-[#E5E5E5] rounded-full overflow-hidden">
          <div
            class="h-full bg-[#FFD400] rounded-full transition-all duration-300"
            :style="{ width: `${barPercent(normalizedDistribution[star])}%` }"
          />
        </div>
        <span class="w-10 text-right text-[#888888] tabular-nums">
          {{ normalizedDistribution[star] }}
        </span>
      </div>
    </div>
  </div>
</template>
