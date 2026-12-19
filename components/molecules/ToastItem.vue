<script setup lang="ts">
import { computed } from 'vue'
import type { ToastMessage } from '~/types'
import BaseIcon from '../atoms/BaseIcon.vue'
import type { IconName } from '../atoms/BaseIcon.vue'

const props = defineProps<{
  toast: ToastMessage
}>()

const emit = defineEmits<{
  close: [id: string]
}>()

const iconName = computed<IconName>(() => {
  switch (props.toast.type) {
    case 'success':
      return 'check'
    case 'error':
      return 'alert'
    case 'warning':
      return 'alert'
    case 'info':
    default:
      return 'info'
  }
})

const styleClasses = computed(() => {
  switch (props.toast.type) {
    case 'success':
      return 'border-l-4 border-l-emerald-600'
    case 'error':
      return 'border-l-4 border-l-[#D92027]'
    case 'warning':
      return 'border-l-4 border-l-[#FFD400]'
    case 'info':
    default:
      return 'border-l-4 border-l-[#111111]'
  }
})

const iconColorClass = computed(() => {
  switch (props.toast.type) {
    case 'success':
      return 'text-emerald-600'
    case 'error':
      return 'text-[#D92027]'
    case 'warning':
      return 'text-amber-500'
    case 'info':
    default:
      return 'text-[#111111]'
  }
})
</script>

<template>
  <div
    role="alert"
    :class="[
      'flex items-start gap-3 w-full max-w-sm bg-white border border-[#E5E5E5] rounded shadow-lg p-3.5',
      styleClasses
    ]"
  >
    <BaseIcon :name="iconName" :size="18" :class="['mt-0.5 shrink-0', iconColorClass]" />
    <div class="flex-1 min-w-0">
      <p class="text-sm font-bold text-[#111111]">
        {{ toast.title }}
      </p>
      <p v-if="toast.message" class="mt-0.5 text-xs text-[#555555] leading-snug">
        {{ toast.message }}
      </p>
    </div>
    <button
      type="button"
      class="p-1 text-[#888888] hover:text-[#111111] transition-colors cursor-pointer shrink-0"
      aria-label="Bildirimi kapat"
      @click="emit('close', toast.id)"
    >
      <BaseIcon name="close" :size="14" />
    </button>
  </div>
</template>
