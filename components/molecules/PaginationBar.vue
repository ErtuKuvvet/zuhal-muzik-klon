<script setup lang="ts">
import { computed } from 'vue'
import BaseIcon from '../atoms/BaseIcon.vue'

const props = withDefaults(
  defineProps<{
    currentPage: number
    totalPages: number
    maxVisible?: number
  }>(),
  {
    maxVisible: 5
  }
)

const emit = defineEmits<{
  change: [page: number]
}>()

const visiblePages = computed<number[]>(() => {
  const total = Math.max(1, props.totalPages)
  const current = Math.min(Math.max(1, props.currentPage), total)
  const half = Math.floor(props.maxVisible / 2)
  let start = Math.max(1, current - half)
  const end = Math.min(total, start + props.maxVisible - 1)
  if (end - start + 1 < props.maxVisible) {
    start = Math.max(1, end - props.maxVisible + 1)
  }
  const pages: number[] = []
  for (let i = start; i <= end; i += 1) {
    pages.push(i)
  }
  return pages
})

function goTo(page: number) {
  if (page >= 1 && page <= props.totalPages && page !== props.currentPage) {
    emit('change', page)
  }
}
</script>

<template>
  <nav v-if="totalPages > 1" aria-label="Sayfalama" class="flex items-center justify-center gap-1.5">
    <button
      type="button"
      :disabled="currentPage <= 1"
      class="inline-flex items-center justify-center w-9 h-9 rounded border border-[#E5E5E5] bg-white text-[#111111] hover:border-[#111111] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
      aria-label="Önceki sayfa"
      @click="goTo(currentPage - 1)"
    >
      <BaseIcon name="chevron-left" :size="16" />
    </button>

    <button
      v-if="visiblePages[0] > 1"
      type="button"
      class="inline-flex items-center justify-center min-w-[36px] h-9 px-2 rounded border border-[#E5E5E5] bg-white text-xs font-semibold text-[#111111] hover:border-[#111111] transition-colors cursor-pointer"
      @click="goTo(1)"
    >
      1
    </button>
    <span v-if="visiblePages[0] > 2" class="px-1 text-xs text-[#888888]">...</span>

    <button
      v-for="page in visiblePages"
      :key="page"
      type="button"
      :aria-current="page === currentPage ? 'page' : undefined"
      :class="[
        'inline-flex items-center justify-center min-w-[36px] h-9 px-2 rounded border text-xs font-semibold transition-colors cursor-pointer',
        page === currentPage
          ? 'bg-[#111111] text-white border-[#111111]'
          : 'bg-white text-[#111111] border-[#E5E5E5] hover:border-[#111111]'
      ]"
      @click="goTo(page)"
    >
      {{ page }}
    </button>

    <span
      v-if="visiblePages[visiblePages.length - 1] < totalPages - 1"
      class="px-1 text-xs text-[#888888]"
    >
      ...
    </span>
    <button
      v-if="visiblePages[visiblePages.length - 1] < totalPages"
      type="button"
      class="inline-flex items-center justify-center min-w-[36px] h-9 px-2 rounded border border-[#E5E5E5] bg-white text-xs font-semibold text-[#111111] hover:border-[#111111] transition-colors cursor-pointer"
      @click="goTo(totalPages)"
    >
      {{ totalPages }}
    </button>

    <button
      type="button"
      :disabled="currentPage >= totalPages"
      class="inline-flex items-center justify-center w-9 h-9 rounded border border-[#E5E5E5] bg-white text-[#111111] hover:border-[#111111] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
      aria-label="Sonraki sayfa"
      @click="goTo(currentPage + 1)"
    >
      <BaseIcon name="chevron-right" :size="16" />
    </button>
  </nav>
</template>
