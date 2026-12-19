import { ref } from 'vue'
import { defineStore } from 'pinia'
import type {
  ApiResponse,
  Banner,
  BannerPlacement,
  Brand,
  Campaign,
  Category,
  Product
} from '~/types'

function extractErrorMessage(err: unknown): string {
  if (err instanceof Error) {
    return err.message
  }
  return 'Katalog verileri alınırken bir hata oluştu.'
}

export const useCatalogStore = defineStore('catalog', () => {
  const categories = ref<Category[]>([])
  const brands = ref<Brand[]>([])
  const campaigns = ref<Campaign[]>([])
  const heroBanners = ref<Banner[]>([])
  const featuredProducts = ref<Product[]>([])
  const newProducts = ref<Product[]>([])
  const bestsellerProducts = ref<Product[]>([])
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  function getBaseUrl(): string {
    return String(useRuntimeConfig().public.apiBaseUrl || 'http://localhost:3001').replace(/\/$/, '')
  }

  async function fetchCategories(force = false): Promise<Category[]> {
    if (!force && categories.value.length > 0) {
      return categories.value
    }
    const res = await $fetch<ApiResponse<Category[]>>(`${getBaseUrl()}/api/categories`)
    if (res.success && Array.isArray(res.data)) {
      categories.value = res.data
    }
    return categories.value
  }

  async function fetchBrands(force = false): Promise<Brand[]> {
    if (!force && brands.value.length > 0) {
      return brands.value
    }
    const res = await $fetch<ApiResponse<Brand[]>>(`${getBaseUrl()}/api/brands`)
    if (res.success && Array.isArray(res.data)) {
      brands.value = res.data
    }
    return brands.value
  }

  async function fetchCampaigns(force = false): Promise<Campaign[]> {
    if (!force && campaigns.value.length > 0) {
      return campaigns.value
    }
    const res = await $fetch<ApiResponse<Campaign[]>>(`${getBaseUrl()}/api/campaigns?active=true`)
    if (res.success && Array.isArray(res.data)) {
      campaigns.value = res.data
    }
    return campaigns.value
  }

  async function fetchBanners(placement?: BannerPlacement): Promise<Banner[]> {
    const query = placement ? `?placement=${encodeURIComponent(placement)}` : ''
    const res = await $fetch<ApiResponse<Banner[]>>(`${getBaseUrl()}/api/banners${query}`)
    if (res.success && Array.isArray(res.data)) {
      if (!placement || placement === 'hero') {
        heroBanners.value = res.data.filter((b) => b.placement === 'hero')
      }
      return res.data
    }
    return []
  }

  async function fetchInitialCatalog(): Promise<void> {
    isLoading.value = true
    error.value = null
    const base = getBaseUrl()

    try {
      const [
        catRes,
        brandRes,
        campRes,
        bannerRes,
        featuredRes,
        newRes,
        bestRes
      ] = await Promise.all([
        $fetch<ApiResponse<Category[]>>(`${base}/api/categories`),
        $fetch<ApiResponse<Brand[]>>(`${base}/api/brands`),
        $fetch<ApiResponse<Campaign[]>>(`${base}/api/campaigns?active=true`),
        $fetch<ApiResponse<Banner[]>>(`${base}/api/banners?placement=hero`),
        $fetch<ApiResponse<Product[]>>(`${base}/api/products/featured?section=featured&limit=10`),
        $fetch<ApiResponse<Product[]>>(`${base}/api/products/featured?section=new&limit=10`),
        $fetch<ApiResponse<Product[]>>(`${base}/api/products/featured?section=bestseller&limit=10`)
      ])

      if (catRes.success) categories.value = catRes.data
      if (brandRes.success) brands.value = brandRes.data
      if (campRes.success) campaigns.value = campRes.data
      if (bannerRes.success) heroBanners.value = bannerRes.data
      if (featuredRes.success) featuredProducts.value = featuredRes.data
      if (newRes.success) newProducts.value = newRes.data
      if (bestRes.success) bestsellerProducts.value = bestRes.data
    } catch (err) {
      error.value = extractErrorMessage(err)
    } finally {
      isLoading.value = false
    }
  }

  return {
    categories,
    brands,
    campaigns,
    heroBanners,
    featuredProducts,
    newProducts,
    bestsellerProducts,
    isLoading,
    error,
    fetchInitialCatalog,
    fetchCategories,
    fetchBrands,
    fetchCampaigns,
    fetchBanners
  }
})
