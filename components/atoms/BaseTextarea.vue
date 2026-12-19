<script setup lang="ts">
withDefaults(
  defineProps<{
    modelValue?: string
    rows?: number
    placeholder?: string
    error?: string
    disabled?: boolean
    id?: string
    name?: string
    maxlength?: number
  }>(),
  {
    modelValue: '',
    rows: 4,
    placeholder: '',
    error: '',
    disabled: false,
    id: undefined,
    name: undefined,
    maxlength: undefined
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  blur: [event: FocusEvent]
}>()

function onInput(event: Event) {
  const target = event.target as HTMLTextAreaElement
  emit('update:modelValue', target.value)
}
</script>

<template>
  <div class="w-full">
    <textarea
      :id="id"
      :name="name"
      :rows="rows"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :maxlength="maxlength"
      :aria-invalid="Boolean(error)"
      :class="[
        'w-full px-3.5 py-2.5 text-sm text-[#111111] bg-white border rounded transition-colors resize-y placeholder:text-[#888888] focus:outline-none focus:ring-2 disabled:bg-[#F5F5F5] disabled:text-[#888888] disabled:cursor-not-allowed',
        error
          ? 'border-[#D92027] focus:border-[#D92027] focus:ring-[#D92027]/20'
          : 'border-[#E5E5E5] focus:border-[#111111] focus:ring-[#111111]/10'
      ]"
      @input="onInput"
      @blur="emit('blur', $event)"
    />
    <p v-if="error" class="mt-1 text-xs font-medium text-[#D92027]">
      {{ error }}
    </p>
  </div>
</template>
