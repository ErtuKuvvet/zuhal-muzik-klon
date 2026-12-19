<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    modelValue?: string | number
    type?: 'text' | 'email' | 'password' | 'search' | 'tel' | 'number' | 'url'
    placeholder?: string
    error?: string
    disabled?: boolean
    readonly?: boolean
    id?: string
    name?: string
    autocomplete?: string
    min?: number | string
    max?: number | string
    maxlength?: number
  }>(),
  {
    modelValue: '',
    type: 'text',
    placeholder: '',
    error: '',
    disabled: false,
    readonly: false,
    id: undefined,
    name: undefined,
    autocomplete: undefined,
    min: undefined,
    max: undefined,
    maxlength: undefined
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  blur: [event: FocusEvent]
  focus: [event: FocusEvent]
  keydown: [event: KeyboardEvent]
}>()

function onInput(event: Event) {
  const target = event.target as HTMLInputElement
  emit('update:modelValue', target.value)
}
</script>

<template>
  <div class="w-full">
    <input
      :id="id"
      :name="name"
      :type="type"
      :value="props.modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      :autocomplete="autocomplete"
      :min="min"
      :max="max"
      :maxlength="maxlength"
      :aria-invalid="Boolean(error)"
      :class="[
        'w-full px-3.5 py-2.5 text-sm text-[#111111] bg-white border rounded transition-colors placeholder:text-[#888888] focus:outline-none focus:ring-2 disabled:bg-[#F5F5F5] disabled:text-[#888888] disabled:cursor-not-allowed',
        error
          ? 'border-[#D92027] focus:border-[#D92027] focus:ring-[#D92027]/20'
          : 'border-[#E5E5E5] focus:border-[#111111] focus:ring-[#111111]/10'
      ]"
      @input="onInput"
      @blur="emit('blur', $event)"
      @focus="emit('focus', $event)"
      @keydown="emit('keydown', $event)"
    />
    <p v-if="error" class="mt-1 text-xs font-medium text-[#D92027]">
      {{ error }}
    </p>
  </div>
</template>
