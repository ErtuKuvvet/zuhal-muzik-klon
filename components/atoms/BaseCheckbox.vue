<script setup lang="ts">
withDefaults(
  defineProps<{
    modelValue: boolean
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
  'update:modelValue': [value: boolean]
}>()

function onChange(event: Event) {
  const target = event.target as HTMLInputElement
  emit('update:modelValue', target.checked)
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
      type="checkbox"
      :checked="modelValue"
      :disabled="disabled"
      class="w-4 h-4 accent-[#111111] border border-[#E5E5E5] rounded cursor-pointer disabled:cursor-not-allowed"
      @change="onChange"
    />
    <span v-if="label">{{ label }}</span>
    <slot v-else />
  </label>
</template>
