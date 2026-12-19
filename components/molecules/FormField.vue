<script setup lang="ts">
withDefaults(
  defineProps<{
    label: string
    htmlFor?: string
    required?: boolean
    error?: string
    helpText?: string
  }>(),
  {
    htmlFor: undefined,
    required: false,
    error: '',
    helpText: ''
  }
)
</script>

<template>
  <div class="w-full space-y-1.5">
    <label
      :for="htmlFor"
      class="block text-xs font-semibold uppercase tracking-wide text-[#111111]"
    >
      {{ label }}
      <span v-if="required" class="text-[#D92027] ml-0.5" aria-hidden="true">*</span>
    </label>
    <slot />
    <p v-if="error" class="text-xs font-medium text-[#D92027]">
      {{ error }}
    </p>
    <p v-else-if="helpText" class="text-xs text-[#888888]">
      {{ helpText }}
    </p>
  </div>
</template>
