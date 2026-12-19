'use strict'

const fs = require('fs')
const path = require('path')
const express = require('express')
const cors = require('cors')
const {
  sendSuccess,
  sendError,
  sendPaginated,
  parsePositiveInt,
  normalizeText,
  filterProducts,
  sortProducts
} = require('./utils/queryHelpers')

const DATA_DIR = path.join(__dirname, 'data')

function loadJson(fileName) {
  const fullPath = path.join(DATA_DIR, fileName)
  return JSON.parse(fs.readFileSync(fullPath, 'utf8'))
}

const categories = loadJson('categories.json')
const brands = loadJson('brands.json')
const products = loadJson('products.json')
const campaigns = loadJson('campaigns.json')
const banners = loadJson('banners.json')
const stores = loadJson('stores.json')

const app = express()
const PORT = Number(process.env.API_PORT) || 3001

app.use(cors())
app.use(express.json())

// 1. GET /api/health
app.get('/api/health', (req, res) => {
  return sendSuccess(res, {
    status: 'ok',
    uptimeSeconds: Math.floor(process.uptime()),
    counts: {
      products: products.length,
      categories: categories.length,
      brands: brands.length,
      campaigns: campaigns.length,
      banners: banners.length,
      stores: stores.length
    }
  })
})

// 2. GET /api/products (filtre, sıralama, sayfalama destekli)
app.get('/api/products', (req, res) => {
  const page = parsePositiveInt(req.query.page, 1)
  const limit = parsePositiveInt(req.query.limit, 20, 100)
  const filtered = filterProducts(products, req.query, campaigns)
  const sorted = sortProducts(filtered, req.query.sort)
  return sendPaginated(res, sorted, page, limit)
})

// 3. GET /api/products/featured (route çakışmasını önlemek için :idOrSlug öncesinde)
app.get('/api/products/featured', (req, res) => {
  const section = String(req.query.section || 'featured').trim().toLowerCase()
  const limit = parsePositiveInt(req.query.limit, 10, 50)

  let matched
  if (section === 'new') {
    matched = products.filter((p) => p.isNew)
  } else if (section === 'bestseller' || section === 'best-seller') {
    matched = products.filter((p) => p.isBestSeller)
  } else if (section === 'featured') {
    matched = products.filter((p) => p.isFeatured)
  } else {
    return sendError(res, 400, 'INVALID_SECTION', 'Geçersiz section parametresi. (featured | new | bestseller)')
  }

  return sendSuccess(res, matched.slice(0, limit))
})

// 4. GET /api/products/:idOrSlug
app.get('/api/products/:idOrSlug', (req, res) => {
  const key = String(req.params.idOrSlug).trim().toLowerCase()
  const product = products.find(
    (p) => p.id.toLowerCase() === key || p.slug.toLowerCase() === key
  )
  if (!product) {
    return sendError(res, 404, 'PRODUCT_NOT_FOUND', 'Ürün bulunamadı.')
  }
  return sendSuccess(res, product)
})

// 5. GET /api/products/:idOrSlug/related
app.get('/api/products/:idOrSlug/related', (req, res) => {
  const key = String(req.params.idOrSlug).trim().toLowerCase()
  const product = products.find(
    (p) => p.id.toLowerCase() === key || p.slug.toLowerCase() === key
  )
  if (!product) {
    return sendError(res, 404, 'PRODUCT_NOT_FOUND', 'Ürün bulunamadı.')
  }

  const limit = parsePositiveInt(req.query.limit, 6, 20)

  const similar = products
    .filter((p) => p.id !== product.id && p.categorySlug === product.categorySlug)
    .sort((a, b) => Number(b.subCategorySlug === product.subCategorySlug) - Number(a.subCategorySlug === product.subCategorySlug) || b.rating - a.rating)
    .slice(0, limit)

  const boughtTogether = products
    .filter((p) => p.id !== product.id && p.categorySlug !== product.categorySlug)
    .sort((a, b) => Number(b.categorySlug === 'enstruman-egitimi' || b.categorySlug === 'efektler' || b.categorySlug === 'amfiler') - Number(a.categorySlug === 'enstruman-egitimi' || a.categorySlug === 'efektler' || a.categorySlug === 'amfiler') || a.price - b.price)
    .slice(0, Math.min(4, limit))

  return sendSuccess(res, {
    similar,
    boughtTogether
  })
})

// 6. GET /api/categories
app.get('/api/categories', (req, res) => {
  const sorted = [...categories].sort((a, b) => a.order - b.order)
  return sendSuccess(res, sorted)
})

// 7. GET /api/categories/:slug
app.get('/api/categories/:slug', (req, res) => {
  const slug = String(req.params.slug).trim().toLowerCase()
  const category = categories.find((c) => c.slug.toLowerCase() === slug)
  if (!category) {
    return sendError(res, 404, 'CATEGORY_NOT_FOUND', 'Kategori bulunamadı.')
  }
  return sendSuccess(res, category)
})

// 8. GET /api/categories/:slug/products (filtre, sıralama, sayfalama destekli)
app.get('/api/categories/:slug/products', (req, res) => {
  const slug = String(req.params.slug).trim().toLowerCase()
  const category = categories.find((c) => c.slug.toLowerCase() === slug)
  if (!category) {
    return sendError(res, 404, 'CATEGORY_NOT_FOUND', 'Kategori bulunamadı.')
  }

  const page = parsePositiveInt(req.query.page, 1)
  const limit = parsePositiveInt(req.query.limit, 20, 100)
  const filtered = filterProducts(products, { ...req.query, category: category.slug }, campaigns)
  const sorted = sortProducts(filtered, req.query.sort)
  return sendPaginated(res, sorted, page, limit)
})

// 9. GET /api/brands
app.get('/api/brands', (req, res) => {
  const featuredOnly = String(req.query.featured || '').toLowerCase() === 'true'
  const list = featuredOnly ? brands.filter((b) => b.isFeatured) : brands
  return sendSuccess(res, list)
})

// 10. GET /api/brands/:slug
app.get('/api/brands/:slug', (req, res) => {
  const slug = String(req.params.slug).trim().toLowerCase()
  const brand = brands.find((b) => b.slug.toLowerCase() === slug)
  if (!brand) {
    return sendError(res, 404, 'BRAND_NOT_FOUND', 'Marka bulunamadı.')
  }
  return sendSuccess(res, brand)
})

// 11. GET /api/brands/:slug/products (filtre, sıralama, sayfalama destekli)
app.get('/api/brands/:slug/products', (req, res) => {
  const slug = String(req.params.slug).trim().toLowerCase()
  const brand = brands.find((b) => b.slug.toLowerCase() === slug)
  if (!brand) {
    return sendError(res, 404, 'BRAND_NOT_FOUND', 'Marka bulunamadı.')
  }

  const page = parsePositiveInt(req.query.page, 1)
  const limit = parsePositiveInt(req.query.limit, 20, 100)
  const filtered = filterProducts(products, { ...req.query, brand: brand.slug }, campaigns)
  const sorted = sortProducts(filtered, req.query.sort)
  return sendPaginated(res, sorted, page, limit)
})

// 12. GET /api/campaigns
app.get('/api/campaigns', (req, res) => {
  const activeOnly = String(req.query.active || '').toLowerCase() === 'true'
  const list = activeOnly ? campaigns.filter((c) => c.isActive) : campaigns
  return sendSuccess(res, list)
})

// 13. GET /api/campaigns/:slug
app.get('/api/campaigns/:slug', (req, res) => {
  const slug = String(req.params.slug).trim().toLowerCase()
  const campaign = campaigns.find((c) => c.slug.toLowerCase() === slug)
  if (!campaign) {
    return sendError(res, 404, 'CAMPAIGN_NOT_FOUND', 'Kampanya bulunamadı.')
  }
  const campaignProducts = products.filter((p) => campaign.productIds.includes(p.id))
  return sendSuccess(res, { ...campaign, products: campaignProducts })
})

// 14. GET /api/banners (placement filtresi)
app.get('/api/banners', (req, res) => {
  const placement = req.query.placement ? String(req.query.placement).trim().toLowerCase() : ''
  const filtered = placement
    ? banners.filter((b) => b.isActive && b.placement.toLowerCase() === placement)
    : banners.filter((b) => b.isActive)
  const sorted = [...filtered].sort((a, b) => a.order - b.order)
  return sendSuccess(res, sorted)
})

// 15. GET /api/search (filtre, sıralama, sayfalama destekli)
app.get('/api/search', (req, res) => {
  const page = parsePositiveInt(req.query.page, 1)
  const limit = parsePositiveInt(req.query.limit, 20, 100)
  const filtered = filterProducts(products, req.query, campaigns)
  const sorted = sortProducts(filtered, req.query.sort)
  return sendPaginated(res, sorted, page, limit)
})

// 16. GET /api/search/suggestions
app.get('/api/search/suggestions', (req, res) => {
  const rawQuery = String(req.query.q || '').trim()
  const normalized = normalizeText(rawQuery)
  const limit = parsePositiveInt(req.query.limit, 5, 12)

  if (!normalized) {
    return sendSuccess(res, {
      query: rawQuery,
      products: [],
      brands: [],
      categories: []
    })
  }

  const matchedProducts = products
    .filter((p) =>
      normalizeText(`${p.name} ${p.brandName} ${p.categorySlug} ${p.subCategorySlug}`).includes(normalized)
    )
    .slice(0, limit)
    .map((p) => ({
      id: p.id,
      name: p.name,
      slug: p.slug,
      brandName: p.brandName,
      price: p.price,
      thumbnailUrl: p.thumbnailUrl
    }))

  const matchedBrands = brands
    .filter((b) => normalizeText(`${b.name} ${b.slug}`).includes(normalized))
    .slice(0, limit)
    .map((b) => ({
      id: b.id,
      name: b.name,
      slug: b.slug,
      logoUrl: b.logoUrl
    }))

  const matchedCategories = categories
    .filter((c) => {
      const catHit = normalizeText(`${c.name} ${c.slug}`).includes(normalized)
      const subHit = c.subCategories.some((s) => normalizeText(`${s.name} ${s.slug}`).includes(normalized))
      return catHit || subHit
    })
    .slice(0, limit)
    .map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      imageUrl: c.imageUrl
    }))

  return sendSuccess(res, {
    query: rawQuery,
    products: matchedProducts,
    brands: matchedBrands,
    categories: matchedCategories
  })
})

// 17. GET /api/stores
app.get('/api/stores', (req, res) => {
  const city = req.query.city ? normalizeText(req.query.city) : ''
  const filtered = city ? stores.filter((s) => normalizeText(s.city).includes(city)) : stores
  return sendSuccess(res, filtered)
})

// Undefined API routes -> 404 JSON
app.use((req, res) => {
  return sendError(res, 404, 'ROUTE_NOT_FOUND', `Rota bulunamadı: ${req.method} ${req.originalUrl}`)
})

// General error handler -> 500 JSON
app.use((err, req, res, next) => {
  console.error('[API Error]', err)
  if (res.headersSent) {
    return next(err)
  }
  return sendError(res, 500, 'INTERNAL_SERVER_ERROR', 'Sunucuda beklenmeyen bir hata oluştu.')
})

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Express API sunucusu http://localhost:${PORT} üzerinde çalışıyor.`)
  })
}

module.exports = app
