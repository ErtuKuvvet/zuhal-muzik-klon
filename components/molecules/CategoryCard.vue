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
    class="group flex items-center gap-4 rounded-lg border border-[#E5E5E5] bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C8102E] hover:bg-[#F5F5F5] hover:shadow-md"
  >
    <div class="flex h-[72px] w-[72px] shrink-0 items-center justify-center overflow-hidden rounded-md border border-[#E5E5E5] bg-[#F5F5F5] transition-colors group-hover:border-[#F2C200] group-hover:bg-white">
      <img
        :src="imageUrl"
        :alt="title"
        loading="lazy"
        class="h-full w-full object-contain p-1 transition-transform duration-200 group-hover:scale-105"
      />
    </div>
    <div class="flex-1 min-w-0">
      <h3 class="text-xs sm:text-sm font-extrabold uppercase tracking-wide text-[#111111] line-clamp-2 transition-colors group-hover:text-[#C8102E]">
        {{ title }}
      </h3>
      <p v-if="productCount !== undefined" class="mt-1 text-[11px] font-medium uppercase text-[#888888]">
        {{ productCount }} ÜRÜN
      </p>
    </div>
  </NuxtLink>
</template>
