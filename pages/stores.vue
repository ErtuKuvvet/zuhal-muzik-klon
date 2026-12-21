<script setup lang="ts">
import { useProducts } from '~/composables/useProducts'

const route = useRoute()
const api = useProducts()
const cities = ['Ankara', 'Antalya', 'Bursa', 'İstanbul', 'İzmir']
const selectedCity = computed(() => typeof route.query.city === 'string' ? route.query.city : '')
const { data, pending, error, refresh } = await useAsyncData(
  () => `stores-${selectedCity.value}`,
  async () => (await api.getStores(selectedCity.value || undefined)).data,
  { watch: [selectedCity] }
)

function filterByCity(city: string) {
  return navigateTo({ path: '/stores', query: city ? { city } : {} }, { replace: true })
}

function handleCityChange(event: Event) {
  if (event.target instanceof HTMLSelectElement) {
    void filterByCity(event.target.value)
  }
}

useSeoMeta({
  title: 'Mağazalar',
  description: 'Akor Müzik’in kurgusal deneyim mağazalarını, adreslerini ve çalışma saatlerini inceleyin.',
  ogTitle: 'Akor Müzik Mağazaları',
  ogDescription: 'Akor Müzik’in kurgusal deneyim mağazalarını, adreslerini ve çalışma saatlerini inceleyin.'
})
</script>

<template>
  <main class="max-w-[1440px] mx-auto px-4 lg:px-6 py-8 space-y-6">
    <Breadcrumb :items="[{ label: 'Mağazalar' }]" />
    <header><h1 class="text-3xl font-black">Mağazalarımız</h1><p class="mt-2 text-sm text-[#555555]">Enstrümanları deneyebileceğiniz örnek mağaza noktaları.</p></header>
    <label class="flex flex-col sm:flex-row sm:items-center gap-2 text-sm font-semibold">
      Şehre göre filtrele
      <select :value="selectedCity" class="w-full sm:w-64 border border-[#E5E5E5] rounded px-3 py-2 bg-white" @change="handleCityChange">
        <option value="">Tüm şehirler</option><option v-for="city in cities" :key="city" :value="city">{{ city }}</option>
      </select>
    </label>
    <div v-if="error" class="p-6 text-center border border-[#D92027]/30 rounded">
      <p class="text-sm text-[#D92027]">Mağazalar yüklenemedi: {{ error.message }}</p><BaseButton class="mt-3" size="sm" @click="refresh()">Tekrar Dene</BaseButton>
    </div>
    <div v-else-if="pending" class="grid md:grid-cols-2 lg:grid-cols-3 gap-4"><BaseSkeleton v-for="i in 6" :key="i" width="100%" height="230px" /></div>
    <EmptyState v-else-if="!data?.length" icon="map-pin" title="Bu şehirde mağaza bulunamadı" description="Başka bir şehir seçebilir veya tüm mağazaları görüntüleyebilirsiniz." />
    <div v-else class="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
      <article v-for="store in data.slice(0, 6)" :key="store.id" class="border border-[#E5E5E5] rounded p-5 space-y-3">
        <div class="flex items-start gap-3">
          <div class="w-10 h-10 rounded-full bg-[#FFD400] flex items-center justify-center shrink-0"><BaseIcon name="map-pin" :size="19" /></div>
          <div><p class="text-xs text-[#888888]">{{ store.city }} · {{ store.district }}</p><h2 class="font-extrabold">{{ store.name }}</h2></div>
        </div>
        <p class="text-sm text-[#555555]">{{ store.address }}</p>
        <p class="text-sm"><span class="font-semibold">Telefon:</span> {{ store.phone }}</p>
        <p class="text-sm"><span class="font-semibold">Çalışma saatleri:</span> {{ store.workingHours }}</p>
        <ul class="flex flex-wrap gap-1.5">
          <li v-for="service in store.services" :key="service" class="bg-[#F5F5F5] rounded px-2 py-1 text-[11px]">{{ service }}</li>
        </ul>
      </article>
    </div>
  </main>
</template>
