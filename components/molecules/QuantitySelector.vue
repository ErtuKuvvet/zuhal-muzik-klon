<script setup lang="ts">
import BaseIcon from '../atoms/BaseIcon.vue'

const props = withDefaults(
  defineProps<{
    modelValue: number
    min?: number
    max?: number
    disabled?: boolean
    size?: 'sm' | 'md'
  }>(),
  {
    min: 1,
    max: 99,
    disabled: false,
    size: 'md'
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: number]
}>()

function decrease() {
  if (!props.disabled && props.modelValue > props.min) {
    emit('update:modelValue', props.modelValue - 1)
  }
}

function increase() {
  if (!props.disabled && props.modelValue < props.max) {
    emit('update:modelValue', props.modelValue + 1)
  }
}
</script>

<template>
  <div
    :class="[
      'inline-flex items-center border border-[#E5E5E5] bg-white rounded overflow-hidden select-none',
      disabled ? 'opacity-50' : ''
    ]"
  >
    <button
      type="button"
      :disabled="disabled || modelValue <= min"
      :class="[
        'inline-flex items-center justify-center text-[#111111] hover:bg-[#F5F5F5] disabled:text-[#888888] disabled:cursor-not-allowed transition-colors cursor-pointer',
        size === 'sm' ? 'w-7 h-7' : 'w-9 h-9'
      ]"
      aria-label="Adedi azalt"
      @click="decrease"
    >
      <BaseIcon name="minus" :size="size === 'sm' ? 12 : 14" />
    </button>
    <span
      :class="[
        'inline-flex items-center justify-center font-semibold text-[#111111] tabular-nums border-x border-[#E5E5E5]',
        size === 'sm' ? 'min-w-[28px] h-7 text-xs px-1.5' : 'min-w-[38px] h-9 text-sm px-2'
      ]"
    >
      {{ modelValue }}
    </span>
    <button
      type="button"
      :disabled="disabled || modelValue >= max"
      :class="[
        'inline-flex items-center justify-center text-[#111111] hover:bg-[#F5F5F5] disabled:text-[#888888] disabled:cursor-not-allowed transition-colors cursor-pointer',
        size === 'sm' ? 'w-7 h-7' : 'w-9 h-9'
      ]"
      aria-label="Adedi artır"
      @click="increase"
    >
      <BaseIcon name="plus" :size="size === 'sm' ? 12 : 14" />
    </button>
  </div>
</template>
