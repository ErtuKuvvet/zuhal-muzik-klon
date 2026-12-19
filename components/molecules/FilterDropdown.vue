<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import BaseIcon from '../atoms/BaseIcon.vue'

withDefaults(
  defineProps<{
    label: string
    activeCount?: number
    align?: 'left' | 'right'
  }>(),
  {
    activeCount: 0,
    align: 'left'
  }
)

const rootRef = ref<HTMLElement | null>(null)
const isOpen = ref(false)

function toggle() {
  isOpen.value = !isOpen.value
}

function close() {
  isOpen.value = false
}

function handleOutsideClick(event: MouseEvent) {
  if (rootRef.value && !rootRef.value.contains(event.target as Node)) {
    isOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleOutsideClick)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleOutsideClick)
})

defineExpose({ close })
</script>

<template>
  <div ref="rootRef" class="relative inline-block">
    <button
      type="button"
      :aria-expanded="isOpen"
      :class="[
        'inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold uppercase tracking-wide rounded border transition-colors whitespace-nowrap cursor-pointer',
        isOpen || activeCount > 0
          ? 'bg-[#111111] text-white border-[#111111]'
          : 'bg-white text-[#111111] border-[#E5E5E5] hover:border-[#111111]'
      ]"
      @click="toggle"
    >
      <span
        v-if="activeCount > 0"
        class="w-2 h-2 rounded-full bg-[#FFD400]"
        aria-hidden="true"
      />
      <span>{{ label }}</span>
      <span v-if="activeCount > 0" class="text-[11px] opacity-90">({{ activeCount }})</span>
      <BaseIcon :name="isOpen ? 'chevron-up' : 'chevron-down'" :size="14" />
    </button>

    <div
      v-if="isOpen"
      :class="[
        'absolute top-full z-30 mt-1.5 min-w-[240px] max-w-[320px] bg-white border border-[#E5E5E5] rounded shadow-lg p-3',
        align === 'right' ? 'right-0' : 'left-0'
      ]"
    >
      <slot :close="close" />
    </div>
  </div>
</template>
