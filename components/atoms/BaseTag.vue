<script setup lang="ts">
withDefaults(
  defineProps<{
    removable?: boolean
    variant?: 'default' | 'accent' | 'dark'
  }>(),
  {
    removable: false,
    variant: 'default'
  }
)

const emit = defineEmits<{
  remove: []
}>()
</script>

<template>
  <span
    :class="[
      'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap border',
      variant === 'accent'
        ? 'bg-[#FFD400] text-[#111111] border-[#FFD400]'
        : variant === 'dark'
          ? 'bg-[#111111] text-white border-[#111111]'
          : 'bg-[#F5F5F5] text-[#111111] border-[#E5E5E5]'
    ]"
  >
    <slot />
    <button
      v-if="removable"
      type="button"
      class="inline-flex items-center justify-center rounded-full p-0.5 hover:bg-black/10 transition-colors cursor-pointer"
      aria-label="Etiketi kaldır"
      @click="emit('remove')"
    >
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
        <line x1="6" y1="6" x2="18" y2="18" />
        <line x1="18" y1="6" x2="6" y2="18" />
      </svg>
    </button>
  </span>
</template>
