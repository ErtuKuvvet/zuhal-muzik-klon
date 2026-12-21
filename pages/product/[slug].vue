<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import type { Product, Review } from '~/types'
import { useProducts } from '~/composables/useProducts'
import { useCart } from '~/composables/useCart'
import { useUserData } from '~/composables/useUserData'
import { useAuth } from '~/composables/useAuth'
import { useFavoritesStore } from '~/stores/favorites'
import { useUiStore } from '~/stores/ui'
import { useToast } from '~/composables/useToast'

const route = useRoute()
const api = useProducts()
const slug = computed(() => String(route.params.slug || ''))
const { data, pending, error, refresh } = await useAsyncData(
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
const uiStore = useUiStore()
const toast = useToast()
const selectedImage = ref('')
const selectedColor = ref('Siyah')
const quantity = ref(1)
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
const isFavorite = computed(() => product.value ? favorites.isFavorite(product.value.id) : false)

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
}, { immediate: true })

async function addProductToCart(item: Product, openMiniCart = false, silent = false) {
  await addToCart(item, {
    quantity: item.id === product.value?.id ? quantity.value : 1,
    selectedColor: item.id === product.value?.id ? selectedColor.value : undefined,
    openMiniCart,
    silent
  })
}

async function addSetToCart() {
  const mainProduct = product.value
  const together = (data.value?.related.boughtTogether ?? []).filter((item) => item.inStock && item.stock > 0)
  if (!mainProduct) return
  if (!mainProduct.inStock || mainProduct.stock <= 0) {
    toast.warning('Ürün seti sepete eklenemedi', 'Ana ürün şu anda stokta bulunmuyor.')
    return
  }
  if (!together.length) {
    toast.warning('Set ürünü bulunamadı', 'Birlikte alınabilecek ürünler şu anda stokta değil.')
    return
  }
  await addProductToCart(mainProduct, false, true)
  for (const item of together) await addProductToCart(item, false, true)
  uiStore.openMiniCart()
  toast.success('Ürün seti sepete eklendi', `${together.length + 1} ürün`)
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
      <section class="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div class="grid grid-cols-[72px_1fr] gap-3">
          <div class="space-y-2">
            <button v-for="image in productImages" :key="image" type="button" class="w-[72px] h-[72px] border rounded p-1" :class="selectedImage === image ? 'border-[#111111]' : 'border-[#E5E5E5]'" @click="selectedImage = image">
              <img :src="image" :alt="product.name" class="w-full h-full object-contain">
            </button>
          </div>
          <div class="min-h-[320px] sm:min-h-[480px] bg-white border border-[#E5E5E5] rounded p-6 flex items-center justify-center">
            <img :src="selectedImage || product.thumbnailUrl" :alt="product.name" class="max-h-[440px] w-full object-contain">
          </div>
        </div>

        <div class="space-y-4">
          <NuxtLink :to="`/brand/${product.brandSlug}`" class="text-sm font-extrabold uppercase tracking-wide text-[#D92027] hover:underline">{{ product.brandName }}</NuxtLink>
          <h1 class="text-2xl sm:text-3xl font-black leading-tight">{{ product.name }}</h1>
          <div class="flex flex-wrap items-center gap-3 text-xs text-[#888888]">
            <BaseRating :value="product.rating" :review-count="product.reviewCount" show-value size="md" />
            <span>Ürün kodu: {{ product.sku }}</span>
          </div>
          <ProductPrice :price="product.price" :original-price="product.originalPrice" :discount-percent="product.discountPercent" size="lg" />
          <p class="text-sm leading-6 text-[#555555]">{{ product.description }}</p>

          <div class="space-y-2">
            <p class="text-xs font-bold uppercase">Renk: <span class="font-medium normal-case text-[#555555]">{{ selectedColor }}</span></p>
            <div class="flex gap-2">
              <button v-for="color in colorOptions" :key="color.name" type="button" :title="color.name" :aria-label="color.name" :aria-pressed="selectedColor === color.name" class="w-8 h-8 rounded-full border-2" :class="selectedColor === color.name ? 'border-[#111111] ring-2 ring-[#FFD400]' : 'border-[#E5E5E5]'" :style="{ backgroundColor: color.value }" @click="selectedColor = color.name" />
            </div>
          </div>

          <div class="rounded border border-[#FFD400] bg-[#FFD400]/20 p-4 text-sm">
            <p class="font-extrabold">Akor Müzik avantajları</p>
            <p class="mt-1 text-xs text-[#555555]">Seçili ürünlerde taksit seçenekleri ve güvenli teslimat. Ödeme adımları bir sonraki aşamada görüntülenir.</p>
          </div>

          <div class="flex items-center gap-2">
            <QuantitySelector v-model="quantity" :min="1" :max="Math.max(1, product.stock)" :disabled="!product.inStock" />
            <BaseButton variant="primary" size="lg" :disabled="!product.inStock" class="flex-1" @click="addProductToCart(product, true)">
              {{ product.inStock ? 'SEPETE EKLE' : 'STOKTA YOK' }}
            </BaseButton>
            <button type="button" class="w-12 h-12 border border-[#E5E5E5] rounded flex items-center justify-center" :aria-label="isFavorite ? 'Favorilerden çıkar' : 'Favorilere ekle'" @click="toggleFavorite">
              <BaseIcon :name="isFavorite ? 'heart-filled' : 'heart'" :size="20" :class="isFavorite ? 'text-[#D92027]' : ''" />
            </button>
          </div>
          <div class="flex flex-wrap gap-4 text-xs">
            <span :class="product.inStock ? 'text-emerald-700' : 'text-[#D92027]'">{{ product.inStock ? `Stokta (${product.stock})` : 'Stokta bulunmuyor' }}</span>
            <span class="text-[#555555]">Özenli paketleme ve takipli kargo</span>
          </div>
        </div>
      </section>

      <section v-if="data?.related.boughtTogether.length" class="space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h2 class="text-xl font-black">Birlikte Alın</h2>
          <BaseButton variant="outline" size="sm" @click="addSetToCart">Seti Sepete Ekle</BaseButton>
        </div>
        <ProductGrid :products="data.related.boughtTogether" :columns="4" />
      </section>

      <section class="space-y-4">
        <h2 class="text-xl font-black">Teknik Özellikler</h2>
        <div v-if="product.specs.length" class="border border-[#E5E5E5] rounded divide-y divide-[#E5E5E5]">
          <div v-for="spec in product.specs" :key="spec.label" class="grid grid-cols-2 gap-4 px-4 py-3 text-sm">
            <span class="font-semibold">{{ spec.label }}</span><span class="text-[#555555]">{{ spec.value }}</span>
          </div>
        </div>
        <p v-else class="text-sm text-[#888888]">Bu ürün için teknik özellik bilgisi bulunmuyor.</p>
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
        <ProductGrid :products="data?.related?.similar ?? []" :columns="4" />
      </section>
    </template>
  </div>
</template>
