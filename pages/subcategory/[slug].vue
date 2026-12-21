<script setup lang="ts">
import type { Category, FilterParams, SortOption, SubCategory } from '~/types'
import { useProducts } from '~/composables/useProducts'

const route = useRoute()
const api = useProducts()
const slug = computed(() => String(route.params.slug || ''))
const allowedSorts: SortOption[] = ['featured', 'price-asc', 'price-desc', 'newest', 'rating-desc', 'discount-desc']
const stringQuery = (value: unknown) => typeof value === 'string' ? value : ''
const filters = computed<FilterParams>(() => {
  const min = Number(route.query.minPrice)
  const max = Number(route.query.maxPrice)
  const sort = stringQuery(route.query.sort) as SortOption
  const brands = stringQuery(route.query.brands)
  return {
    subCategorySlug: slug.value,
    brandSlugs: brands ? brands.split(',').filter(Boolean) : undefined,
    minPrice: stringQuery(route.query.minPrice) && Number.isFinite(min) ? min : undefined,
    maxPrice: stringQuery(route.query.maxPrice) && Number.isFinite(max) ? max : undefined,
    inStockOnly: route.query.inStock === 'true' || undefined,
    sort: allowedSorts.includes(sort) ? sort : 'featured',
    page: Math.max(1, Number(route.query.page) || 1),
    limit: 15
  }
})

const { data, pending, error, refresh } = await useAsyncData(
  () => `subcategory-${slug.value}-${route.fullPath}`,
  async () => {
    const [categories, products, brands] = await Promise.all([
      api.getCategories(),
      api.getProducts(filters.value),
      api.getBrands()
    ])
    const parentCategory = categories.data.find((category) =>
      category.subCategories.some((sub) => sub.slug === slug.value)
    )
    const subCategory = parentCategory?.subCategories.find((sub) => sub.slug === slug.value)
    if (!parentCategory || !subCategory) throw new Error('Alt kategori bulunamadı.')
    return { parentCategory, subCategory, products, brands: brands.data }
  },
  { watch: [() => route.fullPath] }
)

function syncFilters(next: FilterParams) {
  const query: Record<string, string> = {}
  if (next.page && next.page > 1) query.page = String(next.page)
  if (next.sort && next.sort !== 'featured') query.sort = next.sort
  if (next.brandSlugs?.length) query.brands = next.brandSlugs.join(',')
  if (next.minPrice !== undefined) query.minPrice = String(next.minPrice)
  if (next.maxPrice !== undefined) query.maxPrice = String(next.maxPrice)
  if (next.inStockOnly) query.inStock = 'true'
  return navigateTo({ path: route.path, query }, { replace: true })
}

useSeoMeta({
  title: () => data.value?.subCategory.name ?? 'Alt kategori',
  description: () => data.value?.subCategory.description ?? 'Akor Müzik alt kategori ürünlerini keşfedin.',
  ogTitle: () => data.value?.subCategory.name ?? 'Alt kategori',
  ogDescription: () => data.value?.subCategory.description ?? 'Akor Müzik alt kategori ürünlerini keşfedin.'
})
</script>

<template>
  <div class="max-w-[1440px] mx-auto px-4 lg:px-6 py-6 space-y-6">
    <Breadcrumb :items="[{ label: data?.parentCategory.name || 'Kategori', to: data ? `/category/${data.parentCategory.slug}` : undefined }, { label: data?.subCategory.name || 'Alt kategori' }]" />
    <div v-if="error" class="py-12 text-center border border-[#D92027]/30 rounded bg-white">
      <p class="text-sm text-[#D92027]">{{ error.message || 'Alt kategori ürünleri yüklenemedi.' }}</p>
      <BaseButton class="mt-3" size="sm" @click="refresh()">Tekrar Dene</BaseButton>
    </div>
    <div v-else-if="pending && !data" class="space-y-4">
      <BaseSkeleton width="100%" height="220px" />
      <BaseSkeleton width="100%" height="44px" />
      <div class="grid grid-cols-2 md:grid-cols-5 gap-3"><BaseSkeleton v-for="i in 10" :key="i" width="100%" height="240px" /></div>
    </div>
    <template v-else-if="data">
      <header class="relative min-h-44 sm:min-h-56 rounded overflow-hidden bg-[#111111]">
        <img :src="data.parentCategory.bannerUrl" :alt="data.subCategory.name" class="absolute inset-0 w-full h-full object-cover">
        <div class="absolute inset-0 bg-gradient-to-r from-black/75 to-black/10 flex items-end p-6 sm:p-9">
          <div class="text-white">
            <p class="text-xs uppercase tracking-widest text-[#FFD400]">{{ data.parentCategory.name }}</p>
            <h1 class="mt-1 text-2xl sm:text-4xl font-black">{{ data.subCategory.name }}</h1>
            <p class="mt-2 text-sm text-white/80">{{ data.subCategory.description }}</p>
          </div>
        </div>
      </header>
      <FilterBar :filters="filters" :brands="data.brands" :total-count="data.products.pagination.totalItems" @update:filters="syncFilters" @reset="syncFilters({ subCategorySlug: slug, page: 1, limit: 15, sort: 'featured' })" />
      <ProductGrid :products="data.products.data" :columns="5" :loading="pending" @retry="refresh()" />
      <PaginationBar :current-page="data.products.pagination.page" :total-pages="data.products.pagination.totalPages" @change="syncFilters({ ...filters, page: $event })" />
    </template>
  </div>
</template>
