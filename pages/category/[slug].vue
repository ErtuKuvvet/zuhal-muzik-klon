<script setup lang="ts">
import type { FilterParams, SortOption } from '~/types'
import { useProducts } from '~/composables/useProducts'

const route = useRoute()
const api = useProducts()
const slug = computed(() => String(route.params.slug || ''))
const allowedSorts: SortOption[] = ['featured', 'price-asc', 'price-desc', 'newest', 'rating-desc', 'discount-desc']

function queryValue(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function currentFilters(): FilterParams {
  const min = Number(route.query.minPrice)
  const max = Number(route.query.maxPrice)
  const brands = queryValue(route.query.brands)
  const sort = queryValue(route.query.sort) as SortOption
  return {
    categorySlug: slug.value,
    subCategorySlug: queryValue(route.query.subcategory) || undefined,
    brandSlugs: brands ? brands.split(',').filter(Boolean) : undefined,
    minPrice: Number.isFinite(min) && queryValue(route.query.minPrice) ? min : undefined,
    maxPrice: Number.isFinite(max) && queryValue(route.query.maxPrice) ? max : undefined,
    inStockOnly: route.query.inStock === 'true' || undefined,
    discountedOnly: route.query.discounted === 'true' || undefined,
    sort: allowedSorts.includes(sort) ? sort : 'featured',
    page: Math.max(1, Number(route.query.page) || 1),
    limit: 15
  }
}

const filters = computed(currentFilters)
const { data, pending, error, refresh } = await useAsyncData(
  () => `category-${slug.value}-${route.fullPath}`,
  async () => {
    const [category, products, brands] = await Promise.all([
      api.getCategoryBySlug(slug.value),
      api.getCategoryProducts(slug.value, filters.value),
      api.getBrands()
    ])
    return { category: category.data, products, brands: brands.data }
  },
  { watch: [() => route.fullPath] }
)

function syncFilters(next: FilterParams) {
  const query: Record<string, string> = {}
  if (next.page && next.page > 1) query.page = String(next.page)
  if (next.sort && next.sort !== 'featured') query.sort = next.sort
  if (next.subCategorySlug) query.subcategory = next.subCategorySlug
  if (next.brandSlugs?.length) query.brands = next.brandSlugs.join(',')
  if (next.minPrice !== undefined) query.minPrice = String(next.minPrice)
  if (next.maxPrice !== undefined) query.maxPrice = String(next.maxPrice)
  if (next.inStockOnly) query.inStock = 'true'
  if (next.discountedOnly) query.discounted = 'true'
  return navigateTo({ path: route.path, query }, { replace: true })
}

useSeoMeta({
  title: () => data.value?.category.name ?? 'Kategori',
  description: () => data.value?.category.description ?? 'Akor Müzik kategori ürünlerini keşfedin.',
  ogTitle: () => data.value?.category.name ?? 'Kategori',
  ogDescription: () => data.value?.category.description ?? 'Akor Müzik kategori ürünlerini keşfedin.'
})
</script>

<template>
  <div class="max-w-[1440px] mx-auto px-4 lg:px-6 py-6 space-y-6">
    <Breadcrumb :items="[{ label: data?.category.name || 'Kategori' }]" />
    <div v-if="error" class="py-12 text-center border border-[#D92027]/30 rounded bg-white">
      <p class="text-sm text-[#D92027]">Kategori yüklenemedi: {{ error.message }}</p>
      <BaseButton class="mt-3" size="sm" @click="refresh()">Tekrar Dene</BaseButton>
    </div>
    <div v-else-if="pending && !data" class="space-y-4">
      <BaseSkeleton width="100%" height="220px" />
      <BaseSkeleton width="100%" height="44px" />
      <div class="grid grid-cols-2 md:grid-cols-5 gap-3"><BaseSkeleton v-for="i in 10" :key="i" width="100%" height="240px" /></div>
    </div>
    <template v-else-if="data">
      <header class="relative min-h-44 sm:min-h-56 rounded overflow-hidden bg-[#111111]">
        <img :src="data.category.bannerUrl" :alt="data.category.name" class="absolute inset-0 w-full h-full object-cover">
        <div class="absolute inset-0 bg-gradient-to-r from-black/75 to-black/10 flex items-end p-6 sm:p-9">
          <div class="text-white">
            <p class="text-xs uppercase tracking-widest text-[#FFD400]">{{ data.category.productCount }} ürün</p>
            <h1 class="mt-1 text-2xl sm:text-4xl font-black">{{ data.category.name }}</h1>
          </div>
        </div>
      </header>
      <section v-if="data.category.subCategories.length" class="space-y-3">
        <h2 class="text-lg font-extrabold">Alt Kategoriler</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <CategoryCard v-for="sub in data.category.subCategories" :key="sub.id" :title="sub.name" :to="`/subcategory/${sub.slug}`" :image-url="sub.imageUrl" :product-count="sub.productCount" />
        </div>
      </section>
      <p class="text-sm leading-7 text-[#555555]">{{ data.category.description }}</p>
      <section class="space-y-4">
        <h2 class="text-xl font-black">{{ data.category.name }} Ürünleri</h2>
        <FilterBar :filters="filters" :sub-categories="data.category.subCategories" :brands="data.brands" :total-count="data.products.pagination.totalItems" @update:filters="syncFilters" @reset="syncFilters({ categorySlug: slug, page: 1, limit: 15, sort: 'featured' })" />
        <ProductGrid :products="data.products.data" :columns="5" :loading="pending" @retry="refresh()" />
        <PaginationBar :current-page="data.products.pagination.page" :total-pages="data.products.pagination.totalPages" @change="syncFilters({ ...filters, page: $event })" />
      </section>
    </template>
  </div>
</template>
