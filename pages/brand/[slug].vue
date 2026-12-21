<script setup lang="ts">
import type { FilterParams, SortOption } from '~/types'
import { useProducts } from '~/composables/useProducts'

const route = useRoute()
const api = useProducts()
const slug = computed(() => String(route.params.slug || ''))
const allowedSorts: SortOption[] = ['featured', 'price-asc', 'price-desc', 'newest', 'rating-desc', 'discount-desc']
const filters = computed<FilterParams>(() => {
  const min = Number(route.query.minPrice)
  const max = Number(route.query.maxPrice)
  const sort = typeof route.query.sort === 'string' ? route.query.sort as SortOption : 'featured'
  return {
    brandSlugs: [slug.value],
    minPrice: typeof route.query.minPrice === 'string' && Number.isFinite(min) ? min : undefined,
    maxPrice: typeof route.query.maxPrice === 'string' && Number.isFinite(max) ? max : undefined,
    inStockOnly: route.query.inStock === 'true' || undefined,
    sort: allowedSorts.includes(sort) ? sort : 'featured',
    page: Math.max(1, Number(route.query.page) || 1),
    limit: 15
  }
})
const { data, pending, error, refresh } = await useAsyncData(
  () => `brand-${slug.value}-${route.fullPath}`,
  async () => {
    const [brand, products, brands] = await Promise.all([
      api.getBrandBySlug(slug.value),
      api.getBrandProducts(slug.value, filters.value),
      api.getBrands()
    ])
    return { brand: brand.data, products, brands: brands.data }
  },
  { watch: [() => route.fullPath] }
)

function syncFilters(next: FilterParams) {
  const query: Record<string, string> = {}
  if (next.page && next.page > 1) query.page = String(next.page)
  if (next.sort && next.sort !== 'featured') query.sort = next.sort
  if (next.minPrice !== undefined) query.minPrice = String(next.minPrice)
  if (next.maxPrice !== undefined) query.maxPrice = String(next.maxPrice)
  if (next.inStockOnly) query.inStock = 'true'
  return navigateTo({ path: route.path, query }, { replace: true })
}

useSeoMeta({
  title: () => data.value?.brand.name ?? 'Marka',
  description: () => data.value?.brand.description ?? 'Akor Müzik marka ürünlerini keşfedin.',
  ogTitle: () => data.value?.brand.name ?? 'Marka',
  ogDescription: () => data.value?.brand.description ?? 'Akor Müzik marka ürünlerini keşfedin.'
})
</script>

<template>
  <div class="max-w-[1440px] mx-auto px-4 lg:px-6 py-6 space-y-6">
    <Breadcrumb :items="[{ label: data?.brand.name || 'Marka' }]" />
    <div v-if="error" class="py-12 text-center border border-[#D92027]/30 rounded bg-white">
      <p class="text-sm text-[#D92027]">Marka ürünleri yüklenemedi: {{ error.message }}</p>
      <BaseButton class="mt-3" size="sm" @click="refresh()">Tekrar Dene</BaseButton>
    </div>
    <div v-else-if="pending && !data" class="space-y-4">
      <BaseSkeleton width="100%" height="180px" />
      <BaseSkeleton width="100%" height="44px" />
      <div class="grid grid-cols-2 md:grid-cols-5 gap-3"><BaseSkeleton v-for="i in 10" :key="i" width="100%" height="240px" /></div>
    </div>
    <template v-else-if="data">
      <header class="grid md:grid-cols-[220px_1fr] gap-6 items-center border border-[#E5E5E5] rounded p-6 bg-white">
        <div class="h-36 flex items-center justify-center"><img :src="data.brand.logoUrl" :alt="data.brand.name" class="max-h-full max-w-full object-contain"></div>
        <div>
          <p class="text-xs uppercase tracking-widest text-[#D92027]">{{ data.brand.country }}</p>
          <h1 class="mt-1 text-3xl font-black">{{ data.brand.name }}</h1>
          <p class="mt-3 text-sm leading-6 text-[#555555]">{{ data.brand.description }}</p>
        </div>
      </header>
      <FilterBar :filters="filters" :brands="data.brands" :total-count="data.products.pagination.totalItems" @update:filters="syncFilters" @reset="syncFilters({ brandSlugs: [slug], page: 1, limit: 15, sort: 'featured' })" />
      <ProductGrid :products="data.products.data" :columns="5" :loading="pending" @retry="refresh()" />
      <PaginationBar :current-page="data.products.pagination.page" :total-pages="data.products.pagination.totalPages" @change="syncFilters({ ...filters, page: $event })" />
    </template>
  </div>
</template>
