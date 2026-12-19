<script setup lang="ts">
const props = withDefaults(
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

function toggle() {
  if (!props.disabled) {
    emit('update:modelValue', !props.modelValue)
  }
}
</script>

<template>
  <div
    :class="[
      'inline-flex items-center gap-2.5 select-none',
      disabled ? 'opacity-50 cursor-not-allowed' : ''
    ]"
  >
    <button
      :id="id"
      type="button"
      role="switch"
      :aria-checked="modelValue"
      :aria-label="label || 'Anahtar'"
      :disabled="disabled"
      :class="[
        'relative inline-flex h-5 w-10 shrink-0 items-center rounded-full transition-colors duration-200 cursor-pointer disabled:cursor-not-allowed',
        modelValue ? 'bg-[#111111]' : 'bg-[#D4D4D4]'
      ]"
      @click="toggle"
    >
      <span
        :class="[
          'inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow transition-transform duration-200',
          modelValue ? 'translate-x-5' : 'translate-x-1'
        ]"
      />
    </button>
    <span
      v-if="label"
      class="text-xs font-semibold text-[#111111] whitespace-nowrap cursor-pointer"
      @click="toggle"
    >
      {{ label }}
    </span>
  </div>
</template>
