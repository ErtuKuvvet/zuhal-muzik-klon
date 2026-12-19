<script setup lang="ts">
import BaseIcon from '../atoms/BaseIcon.vue'

export interface BreadcrumbItem {
  label: string
  to?: string
}

withDefaults(
  defineProps<{
    items: BreadcrumbItem[]
  }>(),
  {}
)
</script>

<template>
  <nav aria-label="Sayfa konumu" class="w-full">
    <ol class="flex flex-wrap items-center gap-1.5 text-xs text-[#888888]">
      <li>
        <NuxtLink to="/" class="hover:text-[#111111] transition-colors font-medium">
          Ana Sayfa
        </NuxtLink>
      </li>
      <li
        v-for="(item, idx) in items"
        :key="`${item.label}-${idx}`"
        class="inline-flex items-center gap-1.5"
      >
        <BaseIcon name="chevron-right" :size="12" class="text-[#B5B5B5]" />
        <NuxtLink
          v-if="item.to && idx < items.length - 1"
          :to="item.to"
          class="hover:text-[#111111] transition-colors"
        >
          {{ item.label }}
        </NuxtLink>
        <span v-else class="text-[#111111] font-semibold">
          {{ item.label }}
        </span>
      </li>
    </ol>
  </nav>
</template>
