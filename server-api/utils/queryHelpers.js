'use strict'

const VALID_SORT_OPTIONS = new Set([
  'featured',
  'price-asc',
  'price-desc',
  'newest',
  'rating-desc',
  'discount-desc'
])

const SORT_ALIASES = {
  featured: 'featured',
  price_asc: 'price-asc',
  'price-asc': 'price-asc',
  price_desc: 'price-desc',
  'price-desc': 'price-desc',
  newest: 'newest',
  rating_desc: 'rating-desc',
  'rating-desc': 'rating-desc',
  discount_desc: 'discount-desc',
  'discount-desc': 'discount-desc'
}

function nowIso() {
  return new Date().toISOString()
}

function sendSuccess(res, data, status = 200, message) {
  const payload = {
    success: true,
    data,
    timestamp: nowIso()
  }
  if (message) {
    payload.message = message
  }
  return res.status(status).json(payload)
}

function sendError(res, status, code, message, details) {
  const error = { code, message }
  if (Array.isArray(details) && details.length > 0) {
    error.details = details
  }
  return res.status(status).json({
    success: false,
    data: null,
    error,
    timestamp: nowIso()
  })
}

function sendPaginated(res, items, page, limit, message) {
  const totalItems = items.length
  const totalPages = Math.max(1, Math.ceil(totalItems / limit))
  const safePage = Math.min(Math.max(1, page), totalPages)
  const start = (safePage - 1) * limit
  const data = items.slice(start, start + limit)

  const payload = {
    success: true,
    data,
    pagination: {
      page: safePage,
      limit,
      totalItems,
      totalPages,
      hasNextPage: safePage < totalPages,
      hasPrevPage: safePage > 1
    },
    timestamp: nowIso()
  }
  if (message) {
    payload.message = message
  }
  return res.status(200).json(payload)
}

function parsePositiveInt(raw, fallback, max) {
  const parsed = Number.parseInt(String(raw ?? ''), 10)
  if (!Number.isFinite(parsed) || parsed < 1) {
    return fallback
  }
  return max ? Math.min(parsed, max) : parsed
}

function parseNumber(raw) {
  if (raw === undefined || raw === null || raw === '') {
    return null
  }
  const parsed = Number(raw)
  return Number.isFinite(parsed) ? parsed : null
}

function parseBoolean(raw) {
  if (raw === undefined || raw === null || raw === '') {
    return false
  }
  const normalized = String(raw).trim().toLowerCase()
  return normalized === 'true' || normalized === '1' || normalized === 'yes'
}

function normalizeSort(raw) {
  if (!raw) {
    return 'featured'
  }
  const key = String(raw).trim().toLowerCase()
  const mapped = SORT_ALIASES[key]
  return mapped && VALID_SORT_OPTIONS.has(mapped) ? mapped : 'featured'
}

function parseListParam(raw) {
  if (!raw) {
    return []
  }
  if (Array.isArray(raw)) {
    return raw
      .flatMap((v) => String(v).split(','))
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
  }
  return String(raw)
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
}

function normalizeText(value) {
  return String(value || '')
    .toLocaleLowerCase('tr-TR')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ı/g, 'i')
}

function filterProducts(products, query, campaigns = []) {
  const category = query.category || query.categorySlug
  const subcategory = query.subcategory || query.subCategory || query.subCategorySlug
  const brandFilter = parseListParam(query.brand || query.brands || query.brandSlugs)
  const campaignSlug = query.campaign ? String(query.campaign).trim().toLowerCase() : ''
  const inStockOnly = parseBoolean(query.inStock || query.inStockOnly)
  const discountedOnly = parseBoolean(query.discounted || query.discountedOnly)
  const minPrice = parseNumber(query.minPrice)
  const maxPrice = parseNumber(query.maxPrice)
  const minRating = parseNumber(query.minRating)
  const featuredFlag = query.featured !== undefined ? parseBoolean(query.featured) : null
  const isNewFlag = query.isNew !== undefined ? parseBoolean(query.isNew) : null
  const isBestsellerFlag =
    query.isBestseller !== undefined || query.isBestSeller !== undefined
      ? parseBoolean(query.isBestseller ?? query.isBestSeller)
      : null
  const searchQuery = normalizeText(query.q || query.query || '').trim()

  let campaignProductIds = null
  if (campaignSlug) {
    const matchedCampaign = campaigns.find(
      (c) => c.slug.toLowerCase() === campaignSlug || c.id.toLowerCase() === campaignSlug
    )
    campaignProductIds = matchedCampaign ? new Set(matchedCampaign.productIds) : new Set()
  }

  return products.filter((product) => {
    if (category && product.categorySlug.toLowerCase() !== String(category).trim().toLowerCase()) {
      return false
    }
    if (
      subcategory &&
      product.subCategorySlug.toLowerCase() !== String(subcategory).trim().toLowerCase()
    ) {
      return false
    }
    if (brandFilter.length > 0 && !brandFilter.includes(product.brandSlug.toLowerCase())) {
      return false
    }
    if (campaignProductIds !== null && !campaignProductIds.has(product.id)) {
      return false
    }
    if (inStockOnly && !product.inStock) {
      return false
    }
    if (discountedOnly && product.discountPercent <= 0) {
      return false
    }
    if (minPrice !== null && product.price < minPrice) {
      return false
    }
    if (maxPrice !== null && product.price > maxPrice) {
      return false
    }
    if (minRating !== null && product.rating < minRating) {
      return false
    }
    if (featuredFlag !== null && product.isFeatured !== featuredFlag) {
      return false
    }
    if (isNewFlag !== null && product.isNew !== isNewFlag) {
      return false
    }
    if (isBestsellerFlag !== null && product.isBestSeller !== isBestsellerFlag) {
      return false
    }
    if (searchQuery) {
      const haystack = normalizeText(
        `${product.name} ${product.brandName} ${product.categorySlug} ${product.subCategorySlug} ${product.shortDescription} ${product.sku}`
      )
      if (!haystack.includes(searchQuery)) {
        return false
      }
    }
    return true
  })
}

function sortProducts(products, rawSort) {
  const sort = normalizeSort(rawSort)
  const list = [...products]

  switch (sort) {
    case 'price-asc':
      return list.sort((a, b) => a.price - b.price)
    case 'price-desc':
      return list.sort((a, b) => b.price - a.price)
    case 'newest':
      return list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    case 'rating-desc':
      return list.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount)
    case 'discount-desc':
      return list.sort((a, b) => b.discountPercent - a.discountPercent || b.rating - a.rating)
    case 'featured':
    default:
      return list.sort(
        (a, b) =>
          Number(b.isFeatured) - Number(a.isFeatured) ||
          Number(b.isBestSeller) - Number(a.isBestSeller) ||
          b.rating - a.rating
      )
  }
}

module.exports = {
  sendSuccess,
  sendError,
  sendPaginated,
  parsePositiveInt,
  normalizeSort,
  normalizeText,
  filterProducts,
  sortProducts
}
