<script setup lang="ts">
withDefaults(
  defineProps<{
    title: string
    to: string
    imageUrl: string
    productCount?: number
  }>(),
  {
    productCount: undefined
  }
)
</script>

<template>
  <NuxtLink
    :to="to"
    class="group flex items-center gap-3.5 p-3 bg-white border border-[#E5E5E5] rounded hover:border-[#111111] transition-colors duration-150"
  >
    <div class="w-16 h-16 shrink-0 bg-white flex items-center justify-center overflow-hidden rounded">
      <img
        :src="imageUrl"
        :alt="title"
        loading="lazy"
        class="w-full h-full object-contain transition-transform duration-200 group-hover:scale-105"
      />
    </div>
    <div class="flex-1 min-w-0">
      <h3 class="text-xs sm:text-sm font-extrabold uppercase tracking-wide text-[#111111] line-clamp-2 group-hover:underline">
        {{ title }}
      </h3>
      <p v-if="productCount !== undefined" class="mt-1 text-[11px] font-medium text-[#888888] uppercase">
        {{ productCount }} ÜRÜN
      </p>
    </div>
  </NuxtLink>
</template>
