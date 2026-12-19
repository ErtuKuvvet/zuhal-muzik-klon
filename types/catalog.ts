export interface Brand {
  id: string
  name: string
  slug: string
  logoUrl: string
  description: string
  country: string
  productCount: number
  isFeatured: boolean
}

export interface SubCategory {
  id: string
  categoryId: string
  name: string
  slug: string
  description: string
  imageUrl: string
  productCount: number
  order: number
}

export interface Category {
  id: string
  name: string
  slug: string
  description: string
  imageUrl: string
  bannerUrl: string
  order: number
  isInHeader: boolean
  productCount: number
  subCategories: SubCategory[]
}

export interface ProductSpec {
  label: string
  value: string
}

export interface Product {
  id: string
  sku: string
  name: string
  slug: string
  brandId: string
  brandName: string
  brandSlug: string
  categoryId: string
  categorySlug: string
  subCategoryId: string
  subCategorySlug: string
  price: number
  originalPrice: number | null
  discountPercent: number
  currency: 'TRY'
  stock: number
  inStock: boolean
  rating: number
  reviewCount: number
  thumbnailUrl: string
  images: string[]
  shortDescription: string
  description: string
  specs: ProductSpec[]
  badges: string[]
  isNew: boolean
  isBestSeller: boolean
  isFeatured: boolean
  createdAt: string
}

export interface Campaign {
  id: string
  title: string
  slug: string
  description: string
  imageUrl: string
  badgeText: string
  discountPercent: number
  startDate: string
  endDate: string
  targetUrl: string
  isActive: boolean
  productIds: string[]
}

export type BannerPlacement = 'hero' | 'home-mid' | 'home-grid' | 'category-top'

export interface Banner {
  id: string
  title: string
  subtitle: string
  ctaLabel: string
  targetUrl: string
  imageUrl: string
  mobileImageUrl?: string
  placement: BannerPlacement
  backgroundColor?: string
  order: number
  isActive: boolean
}

export type SortOption =
  | 'featured'
  | 'price-asc'
  | 'price-desc'
  | 'newest'
  | 'rating-desc'
  | 'discount-desc'

export interface FilterParams {
  query?: string
  categorySlug?: string
  subCategorySlug?: string
  brandSlugs?: string[]
  minPrice?: number
  maxPrice?: number
  inStockOnly?: boolean
  discountedOnly?: boolean
  minRating?: number
  sort?: SortOption
  page?: number
  limit?: number
}
