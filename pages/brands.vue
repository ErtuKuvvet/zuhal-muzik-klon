<script setup lang="ts">
import { useProducts } from '~/composables/useProducts'

const api = useProducts()
const { data, pending, error, refresh } = await useAsyncData('all-brands', async () => {
  const response = await api.getBrands()
  return response.data
})
useSeoMeta({
  title: 'Markalar',
  description: 'Akor Müzik kataloğundaki özgün müzik ve ses ekipmanı markalarını keşfedin.',
  ogTitle: 'Akor Müzik Markaları',
  ogDescription: 'Akor Müzik kataloğundaki özgün müzik ve ses ekipmanı markalarını keşfedin.'
})
</script>

<template>
  <main class="max-w-[1440px] mx-auto px-4 lg:px-6 py-8 space-y-6">
    <Breadcrumb :items="[{ label: 'Markalar' }]" />
    <header><h1 class="text-3xl font-black">Markalar</h1><p class="mt-2 text-sm text-[#555555]">Farklı müzik yolculuklarına eşlik eden markaları inceleyin.</p></header>
    <div v-if="error" class="p-6 text-center border border-[#D92027]/30 rounded">
      <p class="text-sm text-[#D92027]">Markalar yüklenemedi: {{ error.message }}</p><BaseButton class="mt-3" size="sm" @click="refresh()">Tekrar Dene</BaseButton>
    </div>
    <div v-else-if="pending" class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4"><BaseSkeleton v-for="i in 8" :key="i" width="100%" height="180px" /></div>
    <EmptyState v-else-if="!data?.length" icon="package" title="Marka bulunamadı" description="Şu anda listelenecek marka bulunmuyor." />
    <div v-else class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
      <NuxtLink v-for="brand in data" :key="brand.id" :to="`/brand/${brand.slug}`" class="border border-[#E5E5E5] rounded p-5 bg-white hover:border-[#111111] transition-colors">
        <div class="h-24 flex items-center justify-center"><img :src="brand.logoUrl" :alt="brand.name" class="max-h-full max-w-full object-contain"></div>
        <h2 class="mt-3 font-bold">{{ brand.name }}</h2><p class="mt-1 text-xs text-[#555555] line-clamp-2">{{ brand.description }}</p>
        <p class="mt-2 text-[11px] text-[#888888]">{{ brand.productCount }} ürün</p>
      </NuxtLink>
    </div>
  </main>
</template>
