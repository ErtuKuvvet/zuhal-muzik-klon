import type {
  ApiResponse,
  Banner,
  BannerPlacement,
  Brand,
  Campaign,
  Category,
  FilterParams,
  PaginatedResponse,
  Product
} from '~/types'

export interface RelatedProductsPayload {
  similar: Product[]
  boughtTogether: Product[]
}

export interface CampaignDetail extends Campaign {
  products: Product[]
}

export interface SearchSuggestionProduct {
  id: string
  name: string
  slug: string
  brandName: string
  price: number
  thumbnailUrl: string
}

export interface SearchSuggestionBrand {
  id: string
  name: string
  slug: string
  logoUrl: string
}

export interface SearchSuggestionCategory {
  id: string
  name: string
  slug: string
  imageUrl: string
}

export interface SearchSuggestionsPayload {
  query: string
  products: SearchSuggestionProduct[]
  brands: SearchSuggestionBrand[]
  categories: SearchSuggestionCategory[]
}

export interface StoreLocation {
  id: string
  name: string
  city: string
  district: string
  address: string
  phone: string
  email: string
  workingHours: string
  services: string[]
}

type QueryRecord = Record<string, string | number | boolean | undefined>

function buildProductQuery(params: FilterParams = {}): QueryRecord {
  return {
    q: params.query || undefined,
    category: params.categorySlug || undefined,
    subcategory: params.subCategorySlug || undefined,
    brand: params.brandSlugs && params.brandSlugs.length > 0 ? params.brandSlugs.join(',') : undefined,
    minPrice: params.minPrice !== undefined ? params.minPrice : undefined,
    maxPrice: params.maxPrice !== undefined ? params.maxPrice : undefined,
    inStock: params.inStockOnly ? 'true' : undefined,
    discounted: params.discountedOnly ? 'true' : undefined,
    minRating: params.minRating !== undefined ? params.minRating : undefined,
    sort: params.sort || undefined,
    page: params.page ?? 1,
    limit: params.limit ?? 20
  }
}

export function useProducts() {
  const config = useRuntimeConfig()
  const baseUrl = String(config.public.apiBaseUrl || 'http://localhost:3001').replace(/\/$/, '')

  async function getProducts(params: FilterParams = {}): Promise<PaginatedResponse<Product>> {
    return $fetch<PaginatedResponse<Product>>(`${baseUrl}/api/products`, {
      query: buildProductQuery(params)
    })
  }

  async function getFeaturedProducts(
    section: 'featured' | 'new' | 'bestseller' = 'featured',
    limit = 10
  ): Promise<ApiResponse<Product[]>> {
    return $fetch<ApiResponse<Product[]>>(`${baseUrl}/api/products/featured`, {
      query: { section, limit }
    })
  }

  async function getProductByIdOrSlug(idOrSlug: string): Promise<ApiResponse<Product>> {
    return $fetch<ApiResponse<Product>>(
      `${baseUrl}/api/products/${encodeURIComponent(idOrSlug)}`
    )
  }

  async function getRelatedProducts(
    idOrSlug: string,
    limit = 6
  ): Promise<ApiResponse<RelatedProductsPayload>> {
    return $fetch<ApiResponse<RelatedProductsPayload>>(
      `${baseUrl}/api/products/${encodeURIComponent(idOrSlug)}/related`,
      { query: { limit } }
    )
  }

  async function getCategories(): Promise<ApiResponse<Category[]>> {
    return $fetch<ApiResponse<Category[]>>(`${baseUrl}/api/categories`)
  }

  async function getCategoryBySlug(slug: string): Promise<ApiResponse<Category>> {
    return $fetch<ApiResponse<Category>>(
      `${baseUrl}/api/categories/${encodeURIComponent(slug)}`
    )
  }

  async function getCategoryProducts(
    slug: string,
    params: FilterParams = {}
  ): Promise<PaginatedResponse<Product>> {
    return $fetch<PaginatedResponse<Product>>(
      `${baseUrl}/api/categories/${encodeURIComponent(slug)}/products`,
      { query: buildProductQuery(params) }
    )
  }

  async function getBrands(featuredOnly = false): Promise<ApiResponse<Brand[]>> {
    return $fetch<ApiResponse<Brand[]>>(`${baseUrl}/api/brands`, {
      query: featuredOnly ? { featured: 'true' } : undefined
    })
  }

  async function getBrandBySlug(slug: string): Promise<ApiResponse<Brand>> {
    return $fetch<ApiResponse<Brand>>(
      `${baseUrl}/api/brands/${encodeURIComponent(slug)}`
    )
  }

  async function getBrandProducts(
    slug: string,
    params: FilterParams = {}
  ): Promise<PaginatedResponse<Product>> {
    return $fetch<PaginatedResponse<Product>>(
      `${baseUrl}/api/brands/${encodeURIComponent(slug)}/products`,
      { query: buildProductQuery(params) }
    )
  }

  async function getCampaigns(activeOnly = false): Promise<ApiResponse<Campaign[]>> {
    return $fetch<ApiResponse<Campaign[]>>(`${baseUrl}/api/campaigns`, {
      query: activeOnly ? { active: 'true' } : undefined
    })
  }

  async function getCampaignBySlug(slug: string): Promise<ApiResponse<CampaignDetail>> {
    return $fetch<ApiResponse<CampaignDetail>>(
      `${baseUrl}/api/campaigns/${encodeURIComponent(slug)}`
    )
  }

  async function getBanners(placement?: BannerPlacement): Promise<ApiResponse<Banner[]>> {
    return $fetch<ApiResponse<Banner[]>>(`${baseUrl}/api/banners`, {
      query: placement ? { placement } : undefined
    })
  }

  async function searchProducts(params: FilterParams = {}): Promise<PaginatedResponse<Product>> {
    return $fetch<PaginatedResponse<Product>>(`${baseUrl}/api/search`, {
      query: buildProductQuery(params)
    })
  }

  async function getSearchSuggestions(
    query: string,
    limit = 5
  ): Promise<ApiResponse<SearchSuggestionsPayload>> {
    return $fetch<ApiResponse<SearchSuggestionsPayload>>(`${baseUrl}/api/search/suggestions`, {
      query: { q: query, limit }
    })
  }

  async function getStores(city?: string): Promise<ApiResponse<StoreLocation[]>> {
    return $fetch<ApiResponse<StoreLocation[]>>(`${baseUrl}/api/stores`, {
      query: city ? { city } : undefined
    })
  }

  return {
    baseUrl,
    getProducts,
    getFeaturedProducts,
    getProductByIdOrSlug,
    getRelatedProducts,
    getCategories,
    getCategoryBySlug,
    getCategoryProducts,
    getBrands,
    getBrandBySlug,
    getBrandProducts,
    getCampaigns,
    getCampaignBySlug,
    getBanners,
    searchProducts,
    getSearchSuggestions,
    getStores
  }
}
