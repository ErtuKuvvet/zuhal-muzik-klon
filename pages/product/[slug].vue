<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import type { Product, Review } from '~/types'
import { useProducts, type RelatedProductsPayload } from '~/composables/useProducts'
import { useCart } from '~/composables/useCart'
import { useUserData } from '~/composables/useUserData'
import { useAuth } from '~/composables/useAuth'
import { useFavoritesStore } from '~/stores/favorites'
import { useToast } from '~/composables/useToast'

const route = useRoute()
const api = useProducts()
const slug = computed(() => String(route.params.slug || ''))
const { data, pending, error, refresh } = await useAsyncData<{
  product: Product
  related: RelatedProductsPayload
}>(
  () => `product-${slug.value}`,
  async () => {
    const productResponse = await api.getProductByIdOrSlug(slug.value)
    const relatedResponse = await api.getRelatedProducts(slug.value, 8)
    return { product: productResponse.data, related: relatedResponse.data }
  },
  { watch: [slug] }
)

const { addToCart } = useCart()
const userData = useUserData()
const { user, isAuthenticated } = useAuth()
const favorites = useFavoritesStore()
const toast = useToast()
const selectedImage = ref('')
const hoverImageIndex = ref<number | null>(null)
const selectedColor = ref('Siyah')
const quantity = ref(1)
const selectedAccessoryIds = ref<string[]>([])
const reviews = ref<Review[]>([])
const reviewsPending = ref(true)
const reviewsError = ref('')
const reviewSubmitting = ref(false)
const reviewForm = reactive({ rating: 5, title: '', comment: '' })
const colorOptions = [
  { name: 'Siyah', value: '#111111' },
  { name: 'Beyaz', value: '#F5F5F5' },
  { name: 'Doğal Ahşap', value: '#B57B45' },
  { name: 'Gül Ağacı', value: '#6E2C27' }
]

const product = computed(() => data.value?.product)
const productImages = computed(() => {
  const images = product.value?.images ?? []
  return images.length ? images : product.value ? [product.value.thumbnailUrl] : []
})
const activeProductImage = computed(() => {
  if (hoverImageIndex.value !== null) {
    return productImages.value[hoverImageIndex.value] ?? productImages.value[0] ?? ''
  }
  return selectedImage.value || productImages.value[0] || ''
})
const selectedAccessories = computed<Product[]>(() =>
  (data.value?.related.boughtTogether ?? []).filter(
    (item: Product) => item.inStock && item.stock > 0 && selectedAccessoryIds.value.includes(item.id)
  )
)
const selectedSetTotal = computed(() =>
  (product.value?.price ?? 0) * quantity.value +
  selectedAccessories.value.reduce((sum: number, item: Product) => sum + item.price, 0)
)
const highlightSpecs = computed(() => product.value?.specs.slice(0, 4) ?? [])
const isFavorite = computed(() => product.value ? favorites.isFavorite(product.value.id) : false)

watch(
  () => data.value?.related.boughtTogether,
  (items: Product[] | undefined) => {
    selectedAccessoryIds.value = (items ?? [])
      .filter((item) => item.inStock && item.stock > 0)
      .map((item) => item.id)
  },
  { immediate: true }
)

async function loadReviews() {
  const currentProduct = product.value
  if (!currentProduct || !import.meta.client) return
  reviewsPending.value = true
  reviewsError.value = ''
  try {
    reviews.value = await userData.fetchProductReviews(currentProduct.id)
  } catch (cause) {
    reviewsError.value = cause instanceof Error ? cause.message : 'Yorumlar yüklenemedi.'
  } finally {
    reviewsPending.value = false
  }
}

onMounted(() => {
  selectedImage.value = productImages.value[0] ?? ''
  void loadReviews()
})

watch(productImages, (images: string[]) => {
  if (images.length && !images.includes(selectedImage.value)) selectedImage.value = images[0] ?? ''
  hoverImageIndex.value = null
}, { immediate: true })

function handleGalleryMove(event: MouseEvent) {
  if (productImages.value.length < 2) return
  const bounds = (event.currentTarget as HTMLElement).getBoundingClientRect()
  const position = Math.min(0.999, Math.max(0, (event.clientX - bounds.left) / bounds.width))
  hoverImageIndex.value = Math.floor(position * productImages.value.length)
}

function resetGalleryHover() {
  hoverImageIndex.value = null
  selectedImage.value = productImages.value[0] ?? ''
}

function toggleAccessory(productId: string) {
  selectedAccessoryIds.value = selectedAccessoryIds.value.includes(productId)
    ? selectedAccessoryIds.value.filter((id) => id !== productId)
    : [...selectedAccessoryIds.value, productId]
}

async function addProductToCart(item: Product, silent = false) {
  await addToCart(item, {
    quantity: item.id === product.value?.id ? quantity.value : 1,
    selectedColor: item.id === product.value?.id ? selectedColor.value : undefined,
    silent
  })
}

async function addSetToCart() {
  const mainProduct = product.value
  const together = selectedAccessories.value
  if (!mainProduct) return
  if (!mainProduct.inStock || mainProduct.stock <= 0) {
    toast.warning('Ürün seti sepete eklenemedi', 'Ana ürün şu anda stokta bulunmuyor.')
    return
  }
  await addProductToCart(mainProduct, true)
  for (const item of together) await addProductToCart(item, true)
  toast.success('Seçili ürünler sepete eklendi', `${together.length + 1} ürün`)
}

async function shareProduct() {
  if (!product.value) return
  const shareData = { title: product.value.name, url: window.location.href }
  try {
    if (navigator.share) {
      await navigator.share(shareData)
    } else {
      toast.info('Ürün bağlantısını paylaşmak için tarayıcınızın adres çubuğunu kullanın.')
    }
  } catch (cause) {
    if (cause instanceof DOMException && cause.name === 'AbortError') return
    toast.error('Ürün paylaşılamadı', 'Lütfen tekrar deneyin.')
  }
}

async function toggleFavorite() {
  const currentProduct = product.value
  if (!currentProduct) return
  const added = await favorites.toggleFavorite(currentProduct.id)
  toast.info(added ? 'Favorilere eklendi' : 'Favorilerden çıkarıldı', currentProduct.name)
}

async function submitReview() {
  if (!product.value || !isAuthenticated.value || !user.value) return
  reviewSubmitting.value = true
  try {
    const created = await userData.submitReview({
      productId: product.value.id,
      rating: reviewForm.rating,
      title: reviewForm.title,
      comment: reviewForm.comment
    })
    reviews.value = [created, ...reviews.value]
    reviewForm.title = ''
    reviewForm.comment = ''
    reviewForm.rating = 5
    toast.success('Yorumunuz eklendi')
  } catch (cause) {
    toast.error('Yorum gönderilemedi', cause instanceof Error ? cause.message : 'Lütfen tekrar deneyin.')
  } finally {
    reviewSubmitting.value = false
  }
}

useSeoMeta({
  title: () => product.value?.name ?? 'Ürün',
  description: () => product.value?.shortDescription ?? 'Akor Müzik ürün detayları.',
  ogTitle: () => product.value?.name ?? 'Ürün',
  ogDescription: () => product.value?.shortDescription ?? 'Akor Müzik ürün detayları.'
})
</script>

<template>
  <div class="max-w-[1440px] mx-auto px-4 lg:px-6 py-6 space-y-10">
    <Breadcrumb :items="[
      { label: product?.categorySlug || 'Kategori', to: product ? `/category/${product.categorySlug}` : undefined },
      { label: product?.name || 'Ürün' }
    ]" />
    <div v-if="error" class="py-12 text-center border border-[#D92027]/30 rounded bg-white">
      <p class="text-sm text-[#D92027]">Ürün yüklenemedi: {{ error.message }}</p>
      <BaseButton class="mt-3" size="sm" @click="refresh()">Tekrar Dene</BaseButton>
    </div>
    <div v-else-if="pending || !product" class="grid md:grid-cols-2 gap-6">
      <BaseSkeleton width="100%" height="420px" />
      <BaseSkeleton width="100%" height="420px" />
    </div>
    <template v-else>
      <section class="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        <div class="space-y-3 lg:sticky lg:top-16 lg:z-10 lg:col-span-5">
          <div class="grid grid-cols-[64px_minmax(0,1fr)] gap-3 sm:grid-cols-[76px_minmax(0,1fr)]">
            <div class="max-h-[520px] space-y-2 overflow-y-auto">
              <button
                v-for="(image, index) in productImages"
                :key="`${image}-${index}`"
                type="button"
                class="h-16 w-16 rounded border bg-white p-1 sm:h-[76px] sm:w-[76px]"
                :class="activeProductImage === image ? 'border-[#111111]' : 'border-[#E5E5E5]'"
                :aria-label="`Ürün görseli ${index + 1}`"
                @click="selectedImage = image"
              >
                <img :src="image" :alt="product.name" class="h-full w-full object-contain">
              </button>
            </div>
            <div
              class="flex aspect-square items-center justify-center rounded border border-[#E5E5E5] bg-white p-4 sm:p-8"
              @mousemove="handleGalleryMove"
              @mouseleave="resetGalleryHover"
            >
              <img
                :src="activeProductImage || product.thumbnailUrl"
                :alt="product.name"
                class="max-h-full w-full object-contain transition-transform duration-300"
                :style="{ transform: hoverImageIndex !== null ? `scale(${1 + hoverImageIndex * 0.04})` : undefined }"
              >
            </div>
          </div>
          <div v-if="hoverImageIndex !== null && productImages.length > 1" class="flex gap-1 px-[79px] sm:px-[92px]" aria-hidden="true">
            <span
              v-for="(_, index) in productImages"
              :key="index"
              class="h-0.5 flex-1 transition-colors"
              :class="index === hoverImageIndex ? 'bg-[#D92027]' : 'bg-[#E5E5E5]'"
            />
          </div>
        </div>

        <div class="space-y-5 lg:col-span-7">
          <div class="flex items-center justify-between gap-4">
            <NuxtLink :to="`/brand/${product.brandSlug}`" class="inline-flex rounded bg-[#F5F5F5] px-3 py-1.5 text-xs font-extrabold uppercase tracking-wide text-[#D92027] hover:underline">{{ product.brandName }}</NuxtLink>
            <div class="flex items-center gap-2">
              <button type="button" class="flex h-9 w-9 items-center justify-center rounded border border-[#E5E5E5] hover:border-[#D92027]" :aria-label="isFavorite ? 'Favorilerden çıkar' : 'Favorilere ekle'" @click="toggleFavorite">
                <BaseIcon :name="isFavorite ? 'heart-filled' : 'heart'" :size="18" :class="isFavorite ? 'text-[#D92027]' : ''" />
              </button>
              <button type="button" class="flex h-9 w-9 items-center justify-center rounded border border-[#E5E5E5] hover:bg-[#F5F5F5]" aria-label="Ürünü paylaş" @click="shareProduct">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
                  <path d="m8.7 10.7 6.6-4.4m-6.6 7 6.6 4.1" />
                </svg>
              </button>
            </div>
          </div>
          <h1 class="text-2xl font-black leading-tight sm:text-3xl">{{ product.name }}</h1>
          <div class="flex flex-wrap items-center gap-3 text-xs text-[#888888]">
            <BaseRating :value="product.rating" :review-count="product.reviewCount" show-value size="md" />
            <span>Ürün kodu: {{ product.sku }}</span>
          </div>
          <ProductPrice :price="product.price" :original-price="product.originalPrice" :discount-percent="product.discountPercent" size="lg" />
          <p class="text-sm leading-6 text-[#555555]">{{ product.description }}</p>

          <div class="space-y-2">
            <p class="text-xs font-bold uppercase">Renk: <span class="font-medium normal-case text-[#555555]">{{ selectedColor }}</span></p>
            <div class="flex gap-2">
              <button v-for="color in colorOptions" :key="color.name" type="button" :title="color.name" :aria-label="color.name" :aria-pressed="selectedColor === color.name" class="h-6 w-6 rounded-none border" :class="selectedColor === color.name ? 'border-[#111111] ring-2 ring-[#F2C200] ring-offset-1' : 'border-[#E5E5E5]'" :style="{ backgroundColor: color.value }" @click="selectedColor = color.name" />
            </div>
          </div>

          <div class="rounded border-2 border-dashed border-[#F2C200] bg-[#FFFBE6] p-4">
            <p class="text-sm font-extrabold">Akor Müzik fiyat avantajı</p>
            <p class="mt-1 text-xs leading-relaxed text-[#555555]">Güvenli ödeme, özenli paketleme ve seçili kartlarda taksit seçenekleri.</p>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            <QuantitySelector v-model="quantity" :min="1" :max="Math.max(1, product.stock)" :disabled="!product.inStock" />
            <BaseButton variant="primary" size="lg" :disabled="!product.inStock" class="min-w-[220px] flex-1 !bg-[#111111] hover:!bg-[#F2C200] hover:!text-[#111111]" @click="addProductToCart(product)">
              {{ product.inStock ? 'SEPETE EKLE' : 'STOKTA YOK' }}
            </BaseButton>
          </div>
          <p class="text-xs" :class="product.inStock ? 'text-emerald-700' : 'text-[#D92027]'">{{ product.inStock ? `Stokta (${product.stock})` : 'Stokta bulunmuyor' }}</p>

          <NuxtLink to="/stores" class="flex items-center justify-between gap-3 border-y border-[#E5E5E5] py-3 text-sm font-semibold hover:text-[#D92027]">
            <span>Ürünün Bulunduğu Mağazalar</span><BaseIcon name="arrow-right" :size="16" />
          </NuxtLink>

          <div class="space-y-3">
            <div class="flex flex-wrap gap-2">
              <span class="rounded border border-[#E5E5E5] px-3 py-1.5 text-[11px] font-bold">Güvenli Kart Ödemesi</span>
              <span class="rounded border border-[#E5E5E5] px-3 py-1.5 text-[11px] font-bold">Taksit Seçenekleri</span>
              <span class="rounded border border-[#E5E5E5] px-3 py-1.5 text-[11px] font-bold">256-bit SSL</span>
            </div>
            <div class="rounded border border-sky-200 bg-sky-50 p-3 text-xs leading-relaxed text-sky-900">
              Ödeme seçenekleri sipariş adımında gösterilir. Bu demo mağazada gerçek ödeme alınmaz.
            </div>
          </div>

          <div class="flex flex-col gap-3 rounded border border-[#E5E5E5] bg-[#F5F5F5] p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 class="text-xs font-extrabold uppercase tracking-wide">SİZE YARDIMCI OLALIM</h2>
              <p class="mt-1 text-xs text-[#555555]">Ürünle ilgili sorularınız için uzman ekibimize ulaşın.</p>
            </div>
            <NuxtLink to="/contact" class="inline-flex shrink-0 items-center justify-center rounded bg-[#111111] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#333333]">SİZE ULAŞALIM</NuxtLink>
          </div>
        </div>
      </section>

      <section v-if="data?.related.boughtTogether.length" class="grid gap-5 rounded border border-[#E5E5E5] bg-white p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_250px]">
        <div class="min-w-0">
          <h2 class="text-sm font-black uppercase tracking-wide">BİRLİKTE SATIN ALIN:</h2>
          <div class="mt-3 flex gap-3 overflow-x-auto pb-2">
            <label v-for="item in data.related.boughtTogether.filter((entry) => entry.inStock && entry.stock > 0)" :key="item.id" class="flex w-64 shrink-0 cursor-pointer items-center gap-3 rounded border border-[#E5E5E5] p-2.5 hover:border-[#F2C200]">
              <input type="checkbox" class="accent-[#F2C200]" :checked="selectedAccessoryIds.includes(item.id)" @change="toggleAccessory(item.id)">
              <img :src="item.thumbnailUrl" :alt="item.name" class="h-14 w-14 shrink-0 object-contain">
              <span class="min-w-0">
                <span class="block line-clamp-2 text-xs font-semibold">{{ item.name }}</span>
                <BasePrice :amount="item.price" class="mt-1 !text-xs" />
              </span>
            </label>
          </div>
        </div>
        <aside class="flex flex-col justify-center rounded bg-[#F5F5F5] p-4">
          <p class="text-xs text-[#555555]">Seçili ürünler toplamı</p>
          <BasePrice :amount="selectedSetTotal" class="mt-1 !text-lg !font-extrabold" />
          <BaseButton variant="accent" size="sm" class="mt-3 !bg-[#F2C200] !text-[#111111]" @click="addSetToCart">SEÇİLİ ÜRÜNLERİ SEPETE EKLE</BaseButton>
        </aside>
      </section>

      <section v-if="highlightSpecs.length" class="space-y-3">
        <h2 class="text-xl font-black">ÖNE ÇIKANLAR</h2>
        <dl class="divide-y divide-[#E5E5E5] border-y border-[#E5E5E5]">
          <div v-for="spec in highlightSpecs" :key="spec.label" class="grid grid-cols-2 gap-4 py-3 text-sm">
            <dt class="font-semibold">{{ spec.label }}</dt><dd class="text-[#555555]">{{ spec.value }}</dd>
          </div>
        </dl>
      </section>

      <section class="space-y-4">
        <h2 class="text-xl font-black">Teknik Özellikler</h2>
        <div v-if="product.specs.length" class="divide-y divide-[#E5E5E5] rounded border border-[#E5E5E5]">
          <div v-for="spec in product.specs" :key="spec.label" class="grid grid-cols-2 gap-4 px-4 py-3 text-sm">
            <span class="font-semibold">{{ spec.label }}</span><span class="text-[#555555]">{{ spec.value }}</span>
          </div>
        </div>
        <p v-else class="text-sm text-[#888888]">Bu ürün için teknik özellik bilgisi bulunmuyor.</p>
      </section>

      <section class="space-y-4">
        <h2 class="text-xl font-black">VİDEOLAR</h2>
        <div class="grid gap-3 sm:grid-cols-2">
          <article v-for="label in ['Ürün Tanıtımı', 'Kullanım ve Detaylar']" :key="label" class="flex min-h-36 items-center gap-4 rounded border border-[#E5E5E5] bg-[#F5F5F5] p-4">
            <span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#111111] text-[#F2C200]"><BaseIcon name="arrow-right" :size="20" /></span>
            <span><span class="block text-sm font-bold">{{ label }}</span><span class="mt-1 block text-xs text-[#666666]">{{ product.name }} için demo video alanı</span></span>
          </article>
        </div>
      </section>

      <section class="space-y-4">
        <h2 class="text-xl font-black">GÖNDERİM VE TESLİMAT</h2>
        <div class="grid gap-4 md:grid-cols-2">
          <article class="rounded border border-[#E5E5E5] p-4">
            <h3 class="text-sm font-bold">Teslimat Özeti</h3>
            <p class="mt-2 text-sm leading-relaxed text-[#555555]">Siparişiniz özenle paketlenir ve takip bilgisiyle birlikte adresinize gönderilir.</p>
            <NuxtLink to="/stores" class="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#D92027] hover:underline">Mağaza teslimat noktalarını görün <BaseIcon name="arrow-right" :size="13" /></NuxtLink>
          </article>
          <ul class="space-y-2 rounded border border-[#E5E5E5] bg-[#F5F5F5] p-4 text-sm text-[#444444]">
            <li class="flex gap-2"><BaseIcon name="check" :size="16" class="text-emerald-700" />Sipariş hazırlık durumu hesabınızdan izlenebilir.</li>
            <li class="flex gap-2"><BaseIcon name="check" :size="16" class="text-emerald-700" />Kargo ücreti ödeme adımında belirtilir.</li>
            <li class="flex gap-2"><BaseIcon name="check" :size="16" class="text-emerald-700" />Teslimat süresi adres ve ürün durumuna göre değişebilir.</li>
          </ul>
        </div>
      </section>

      <section class="space-y-5">
        <h2 class="text-xl font-black">Kullanıcı Yorumları</h2>
        <RatingSummary :average="product.rating" :total-reviews="product.reviewCount" />
        <div v-if="reviewsPending" class="space-y-2"><BaseSkeleton width="100%" height="70px" /><BaseSkeleton width="100%" height="70px" /></div>
        <div v-else-if="reviewsError" class="rounded border border-[#D92027]/30 p-4 text-sm">
          <p class="text-[#D92027]">{{ reviewsError }}</p>
          <BaseButton class="mt-2" size="sm" @click="loadReviews">Yorumları Tekrar Yükle</BaseButton>
        </div>
        <p v-else-if="reviews.length === 0" class="text-sm text-[#888888]">Henüz yorum yok. İlk yorumu siz paylaşabilirsiniz.</p>
        <article v-for="review in reviews" :key="review.id" class="border border-[#E5E5E5] rounded p-4">
          <div class="flex items-center justify-between gap-3">
            <h3 class="font-bold text-sm">{{ review.title }}</h3>
            <BaseRating :value="review.rating" />
          </div>
          <p class="mt-2 text-sm text-[#555555]">{{ review.comment }}</p>
          <p class="mt-2 text-xs text-[#888888]">{{ review.userName }} · {{ review.createdAt.slice(0, 10) }}</p>
        </article>
        <form v-if="isAuthenticated" class="border border-[#E5E5E5] rounded p-4 space-y-3" @submit.prevent="submitReview">
          <h3 class="font-bold">Yorum yazın</h3>
          <label class="block text-xs font-semibold">Puan
            <select v-model.number="reviewForm.rating" class="ml-2 border border-[#E5E5E5] rounded px-2 py-1">
              <option v-for="rating in [5, 4, 3, 2, 1]" :key="rating" :value="rating">{{ rating }}</option>
            </select>
          </label>
          <BaseInput v-model="reviewForm.title" placeholder="Yorum başlığı" required />
          <BaseTextarea v-model="reviewForm.comment" placeholder="Ürün deneyiminizi paylaşın" :maxlength="1000" required />
          <BaseButton type="submit" :loading="reviewSubmitting">Yorumu Gönder</BaseButton>
        </form>
        <p v-else class="text-xs text-[#888888]">Yorum yazmak için giriş yapın.</p>
      </section>

      <section class="space-y-4">
        <h2 class="text-xl font-black">Benzer Ürünler</h2>
        <ProductGrid :products="data?.related?.similar.slice(0, 4) ?? []" :columns="4" />
      </section>
    </template>
  </div>
</template>
