<script setup lang="ts">
import { computed } from 'vue'

type ButtonVariant = 'primary' | 'accent' | 'outline' | 'danger' | 'ghost'
type ButtonSize = 'sm' | 'md' | 'lg'

const props = withDefaults(
  defineProps<{
    variant?: ButtonVariant
    size?: ButtonSize
    loading?: boolean
    disabled?: boolean
    fullWidth?: boolean
    type?: 'button' | 'submit' | 'reset'
  }>(),
  {
    variant: 'primary',
    size: 'md',
    loading: false,
    disabled: false,
    fullWidth: false,
    type: 'button'
  }
)

const emit = defineEmits<{
  click: [event: MouseEvent]
}>()

const isDisabled = computed(() => props.disabled || props.loading)

const variantClasses = computed(() => {
  switch (props.variant) {
    case 'accent':
      return 'bg-[#FFD400] text-[#111111] hover:bg-[#e6bf00] border border-[#FFD400]'
    case 'outline':
      return 'bg-white text-[#111111] border border-[#111111] hover:bg-[#F5F5F5] hover:text-[#111111]'
    case 'danger':
      return 'bg-[#D92027] text-white border border-[#D92027] hover:bg-[#b81b21]'
    case 'ghost':
      return 'bg-transparent text-[#111111] border border-transparent hover:bg-[#F5F5F5]'
    case 'primary':
    default:
      return 'bg-[#111111] text-white border border-[#111111] hover:bg-white hover:text-[#111111] hover:border-[#111111]'
  }
})

const sizeClasses = computed(() => {
  switch (props.size) {
    case 'sm':
      return 'px-3 py-1.5 text-xs gap-1.5'
    case 'lg':
      return 'px-6 py-3.5 text-base gap-2.5'
    case 'md':
    default:
      return 'px-4 py-2.5 text-sm gap-2'
  }
})

function handleClick(event: MouseEvent) {
  if (!isDisabled.value) {
    emit('click', event)
  }
}
</script>

<template>
  <button
    :type="type"
    :disabled="isDisabled"
    :aria-busy="loading"
    :class="[
      'inline-flex items-center justify-center font-semibold tracking-wide transition-colors duration-150 rounded cursor-pointer select-none disabled:opacity-50 disabled:cursor-not-allowed',
      variantClasses,
      sizeClasses,
      fullWidth ? 'w-full' : ''
    ]"
    @click="handleClick"
  >
    <svg
      v-if="loading"
      class="animate-spin h-4 w-4 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle
        class="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        stroke-width="3"
      />
      <path
        class="opacity-90"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
    <slot />
  </button>
</template>
