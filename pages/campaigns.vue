<script setup lang="ts">
import type { CampaignDetail } from '~/composables/useProducts'
import { useProducts } from '~/composables/useProducts'

const route = useRoute()
const api = useProducts()
const selectedSlug = computed(() => typeof route.query.slug === 'string' ? route.query.slug : '')
const { data, pending, error, refresh } = await useAsyncData(
  () => `campaigns-${selectedSlug.value}`,
  async () => {
    const campaigns = await api.getCampaigns()
    let selected: CampaignDetail | null = null
    if (selectedSlug.value) selected = (await api.getCampaignBySlug(selectedSlug.value)).data
    return { campaigns: campaigns.data, selected }
  },
  { watch: [selectedSlug] }
)

useSeoMeta({
  title: 'Kampanyalar',
  description: 'Akor Müzik’te müzik ekipmanlarına yönelik dönemsel fırsatları keşfedin.',
  ogTitle: 'Akor Müzik Kampanyaları',
  ogDescription: 'Akor Müzik’te müzik ekipmanlarına yönelik dönemsel fırsatları keşfedin.'
})
</script>

<template>
  <main class="max-w-[1440px] mx-auto px-4 lg:px-6 py-8 space-y-8">
    <Breadcrumb :items="[{ label: 'Kampanyalar' }]" />
    <header><h1 class="text-3xl font-black">Kampanyalar</h1><p class="mt-2 text-sm text-[#555555]">Müzik yolculuğunuz için güncel fırsat seçkileri.</p></header>
    <div v-if="error" class="p-6 text-center border border-[#D92027]/30 rounded">
      <p class="text-sm text-[#D92027]">Kampanyalar yüklenemedi: {{ error.message }}</p><BaseButton class="mt-3" size="sm" @click="refresh()">Tekrar Dene</BaseButton>
    </div>
    <div v-else-if="pending" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"><BaseSkeleton v-for="i in 6" :key="i" width="100%" height="300px" /></div>
    <EmptyState v-else-if="!data?.campaigns.length" icon="package" title="Aktif kampanya bulunamadı" description="Yeni kampanyalar için daha sonra tekrar uğrayın." />
    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      <article v-for="campaign in data.campaigns.slice(0, 6)" :key="campaign.id" class="overflow-hidden border border-[#E5E5E5] rounded bg-white">
        <NuxtLink :to="{ path: '/campaigns', query: { slug: campaign.slug } }" class="block relative">
          <img :src="campaign.imageUrl" :alt="campaign.title" class="w-full aspect-[16/9] object-cover">
          <span class="absolute top-3 left-3 bg-[#FFD400] px-3 py-1 text-xs font-extrabold">-%{{ campaign.discountPercent }}</span>
        </NuxtLink>
        <div class="p-4">
          <p class="text-[11px] font-bold uppercase tracking-wide text-[#D92027]">{{ campaign.badgeText }}</p>
          <h2 class="mt-1 text-lg font-extrabold">{{ campaign.title }}</h2>
          <p class="mt-2 text-sm text-[#555555]">{{ campaign.description }}</p>
          <p class="mt-3 text-xs text-[#888888]">{{ campaign.startDate.slice(0, 10) }} – {{ campaign.endDate.slice(0, 10) }}</p>
          <NuxtLink :to="{ path: '/campaigns', query: { slug: campaign.slug } }" class="inline-flex mt-3 text-xs font-bold hover:underline">Kampanya ürünlerini gör →</NuxtLink>
        </div>
      </article>
    </div>

    <section v-if="data?.selected" class="space-y-4 border-t border-[#E5E5E5] pt-7">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div><p class="text-xs uppercase tracking-widest text-[#D92027]">Seçili Kampanya</p><h2 class="mt-1 text-2xl font-black">{{ data.selected.title }}</h2></div>
        <NuxtLink to="/campaigns" class="text-sm font-bold hover:underline">Tüm kampanyalar</NuxtLink>
      </div>
      <ProductGrid :products="data.selected.products.filter(product => product.discountPercent > 0)" :columns="4" />
    </section>
  </main>
</template>
