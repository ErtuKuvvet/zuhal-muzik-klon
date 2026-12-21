<script setup lang="ts">
import type { FilterParams, SortOption } from '~/types'
import { useProducts } from '~/composables/useProducts'

const route = useRoute()
const api = useProducts()
const searchQuery = computed(() => typeof route.query.q === 'string' ? route.query.q.trim() : '')
const allowedSorts: SortOption[] = ['featured', 'price-asc', 'price-desc', 'newest', 'rating-desc', 'discount-desc']
const filters = computed<FilterParams>(() => {
  const min = Number(route.query.minPrice)
  const max = Number(route.query.maxPrice)
  const sort = typeof route.query.sort === 'string' ? route.query.sort as SortOption : 'featured'
  const brands = typeof route.query.brands === 'string' ? route.query.brands : ''
  return {
    query: searchQuery.value || undefined,
    brandSlugs: brands ? brands.split(',').filter(Boolean) : undefined,
    minPrice: typeof route.query.minPrice === 'string' && Number.isFinite(min) ? min : undefined,
    maxPrice: typeof route.query.maxPrice === 'string' && Number.isFinite(max) ? max : undefined,
    inStockOnly: route.query.inStock === 'true' || undefined,
    discountedOnly: route.query.discounted === 'true' || undefined,
    sort: allowedSorts.includes(sort) ? sort : 'featured',
    page: Math.max(1, Number(route.query.page) || 1),
    limit: 15
  }
})
const { data, pending, error, refresh } = await useAsyncData(
  () => `search-${route.fullPath}`,
  async () => {
    const [products, brands, suggestions] = await Promise.all([
      api.searchProducts(filters.value),
      api.getBrands(),
      searchQuery.value ? api.getSearchSuggestions(searchQuery.value, 6) : Promise.resolve(null)
    ])
    return { products, brands: brands.data, suggestions: suggestions?.data }
  },
  { watch: [() => route.fullPath] }
)

function syncFilters(next: FilterParams) {
  const query: Record<string, string> = {}
  if (searchQuery.value) query.q = searchQuery.value
  if (route.query.discounted === 'true' || next.discountedOnly) query.discounted = 'true'
  if (next.page && next.page > 1) query.page = String(next.page)
  if (next.sort && next.sort !== 'featured') query.sort = next.sort
  if (next.brandSlugs?.length) query.brands = next.brandSlugs.join(',')
  if (next.minPrice !== undefined) query.minPrice = String(next.minPrice)
  if (next.maxPrice !== undefined) query.maxPrice = String(next.maxPrice)
  if (next.inStockOnly) query.inStock = 'true'
  return navigateTo({ path: '/search', query }, { replace: true })
}

useSeoMeta({
  title: () => searchQuery.value ? `Arama: ${searchQuery.value}` : 'Ürün Ara',
  description: 'Akor Müzik ürün kataloğunda aradığınız enstrüman ve ses ekipmanlarını bulun.',
  ogTitle: () => searchQuery.value ? `Arama: ${searchQuery.value}` : 'Ürün Ara',
  ogDescription: 'Akor Müzik ürün kataloğunda aradığınız enstrüman ve ses ekipmanlarını bulun.'
})
</script>

<template>
  <div class="max-w-[1440px] mx-auto px-4 lg:px-6 py-6 space-y-5">
    <Breadcrumb :items="[{ label: 'Arama Sonuçları' }]" />
    <header>
      <h1 class="text-2xl font-black">{{ searchQuery ? `“${searchQuery}” arama sonuçları` : 'Ürünleri Keşfedin' }}</h1>
      <p v-if="data" class="mt-1 text-sm text-[#888888]">{{ data.products.pagination.totalItems }} ürün bulundu</p>
    </header>
    <div v-if="error" class="py-10 text-center border border-[#D92027]/30 rounded bg-white">
      <p class="text-sm text-[#D92027]">Arama sonuçları yüklenemedi: {{ error.message }}</p>
      <BaseButton class="mt-3" size="sm" @click="refresh()">Tekrar Dene</BaseButton>
    </div>
    <div v-else-if="pending && !data" class="space-y-4">
      <BaseSkeleton width="100%" height="44px" />
      <div class="grid grid-cols-2 md:grid-cols-5 gap-3"><BaseSkeleton v-for="i in 10" :key="i" width="100%" height="240px" /></div>
    </div>
    <template v-else-if="data">
      <FilterBar :filters="filters" :brands="data.brands" :total-count="data.products.pagination.totalItems" @update:filters="syncFilters" @reset="syncFilters({ query: searchQuery, page: 1, limit: 15, sort: 'featured', discountedOnly: route.query.discounted === 'true' })" />
      <ProductGrid :products="data.products.data" :columns="5" :loading="pending" @retry="refresh()" />
      <div v-if="data.products.data.length === 0 && data.suggestions" class="space-y-3">
        <h2 class="font-bold">Bunlara da göz atın</h2>
        <div class="flex flex-wrap gap-3">
          <NuxtLink v-for="category in data.suggestions.categories" :key="category.id" :to="`/category/${category.slug}`" class="border border-[#E5E5E5] rounded p-3 text-sm hover:border-[#111111]">{{ category.name }}</NuxtLink>
          <NuxtLink v-for="brand in data.suggestions.brands" :key="brand.id" :to="`/brand/${brand.slug}`" class="border border-[#E5E5E5] rounded p-3 text-sm hover:border-[#111111]">{{ brand.name }}</NuxtLink>
        </div>
      </div>
      <PaginationBar :current-page="data.products.pagination.page" :total-pages="data.products.pagination.totalPages" @change="syncFilters({ ...filters, page: $event })" />
    </template>
  </div>
</template>
