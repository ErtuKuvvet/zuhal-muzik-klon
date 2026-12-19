<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    modelValue: string | number | boolean
    value: string | number | boolean
    name: string
    label?: string
    id?: string
    disabled?: boolean
  }>(),
  {
    label: '',
    id: undefined,
    disabled: false
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string | number | boolean]
}>()

const isChecked = computed(() => props.modelValue === props.value)

function onChange() {
  if (!props.disabled) {
    emit('update:modelValue', props.value)
  }
}
</script>

<template>
  <label
    :for="id"
    :class="[
      'inline-flex items-center gap-2 text-sm text-[#111111] select-none',
      disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
    ]"
  >
    <input
      :id="id"
      type="radio"
      :name="name"
      :value="String(value)"
      :checked="isChecked"
      :disabled="disabled"
      class="w-4 h-4 accent-[#111111] cursor-pointer disabled:cursor-not-allowed"
      @change="onChange"
    />
    <span v-if="label">{{ label }}</span>
    <slot v-else />
  </label>
</template>
