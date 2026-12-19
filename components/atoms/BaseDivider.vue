<script setup lang="ts">
withDefaults(
  defineProps<{
    orientation?: 'horizontal' | 'vertical'
    label?: string
  }>(),
  {
    orientation: 'horizontal',
    label: ''
  }
)
</script>

<template>
  <div
    v-if="orientation === 'vertical'"
    role="separator"
    aria-orientation="vertical"
    class="inline-block w-px self-stretch bg-[#E5E5E5]"
  />
  <div
    v-else-if="label"
    role="separator"
    class="flex items-center gap-3 w-full"
  >
    <span class="flex-1 h-px bg-[#E5E5E5]" />
    <span class="text-xs font-medium text-[#888888] uppercase tracking-wider whitespace-nowrap">
      {{ label }}
    </span>
    <span class="flex-1 h-px bg-[#E5E5E5]" />
  </div>
  <hr v-else class="w-full border-0 border-t border-[#E5E5E5]" />
</template>
