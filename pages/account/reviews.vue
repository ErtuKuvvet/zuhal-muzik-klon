<script setup lang="ts">
import { onMounted, ref } from 'vue'
import type { Product, Review } from '~/types'
import { formatDate } from '~/utils/format'
import { useProducts } from '~/composables/useProducts'
import { useToast } from '~/composables/useToast'
import { useUserData } from '~/composables/useUserData'

definePageMeta({ layout: 'account', middleware: ['auth'] })
useSeoMeta({ title: 'Yorumlarım | Akor Müzik', description: 'Ürünler için yazdığınız yorumları görüntüleyin.' })

const { fetchUserReviews, deleteReview } = useUserData()
const { getProductByIdOrSlug } = useProducts()
const toast = useToast()
const reviews = ref<Review[]>([])
const productNames = ref<Record<string, string>>({})
const productSlugs = ref<Record<string, string>>({})
const isLoading = ref(true)
const isDeleting = ref('')
const loadError = ref('')

onMounted(() => {
  void loadReviews()
})

async function loadReviews() {
  isLoading.value = true
  loadError.value = ''
  try {
    reviews.value = await fetchUserReviews()
    const productIds = [...new Set(reviews.value.map((review) => review.productId))]
    const responses = await Promise.all(productIds.map((id) => getProductByIdOrSlug(id)))
    productNames.value = Object.fromEntries(
      responses.flatMap((response) =>
        response.success && response.data
          ? [[response.data.id, response.data.name] as [string, string]]
          : []
      )
    )
    productSlugs.value = Object.fromEntries(
      responses.flatMap((response) =>
        response.success
          ? [[response.data.id, response.data.slug] as [string, string]]
          : []
      )
    )
  } catch (error) {
    loadError.value = error instanceof Error ? error.message : 'Yorumlarınız yüklenemedi.'
  } finally {
    isLoading.value = false
  }
}

async function handleDelete(review: Review) {
  if (!window.confirm('Bu yorumu silmek istediğinize emin misiniz?')) return
  isDeleting.value = review.id
  try {
    await deleteReview(review.id)
    reviews.value = reviews.value.filter((item) => item.id !== review.id)
    toast.success('Yorum silindi')
  } catch (error) {
    loadError.value = error instanceof Error ? error.message : 'Yorum silinemedi.'
  } finally {
    isDeleting.value = ''
  }
}
</script>

<template>
  <div class="space-y-5">
    <header>
      <p class="text-xs font-bold uppercase tracking-wider text-[#888888]">Hesap Bilgileri</p>
      <h2 class="mt-1 text-2xl font-black">Yorumlarım</h2>
    </header>
    <div v-if="isLoading" class="space-y-3" role="status">
      <BaseSkeleton v-for="row in 2" :key="row" width="100%" height="128px" rounded="sm" />
      <p class="text-sm text-[#555555]">Yorumlarınız yükleniyor...</p>
    </div>
    <div v-else-if="loadError" role="alert" class="rounded border border-red-200 bg-white p-4 text-sm text-[#D92027]">
      {{ loadError }} <button type="button" class="font-bold underline" @click="loadReviews">Tekrar dene</button>
    </div>
    <EmptyState
      v-else-if="reviews.length === 0"
      icon="star"
      title="Henüz yorum yapmadınız"
      description="Satın aldığınız ürünleri değerlendirerek diğer müzisyenlere yardımcı olun."
      action-label="Ürünleri Keşfet"
      @action="navigateTo('/search')"
    />
    <article v-for="review in reviews" v-else :key="review.id" class="rounded border border-[#E5E5E5] bg-white p-4 sm:p-5">
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <NuxtLink
            v-if="productNames[review.productId]"
            :to="`/product/${productSlugs[review.productId]}`"
            class="text-xs font-bold uppercase tracking-wide text-[#D92027] hover:underline"
          >
            {{ productNames[review.productId] }}
          </NuxtLink>
          <p v-else class="text-xs font-bold uppercase tracking-wide text-[#888888]">Ürün: {{ review.productId }}</p>
          <h3 class="mt-1 text-base font-extrabold">{{ review.title }}</h3>
          <div class="mt-1 flex items-center gap-2 text-sm" :aria-label="`${review.rating} / 5 yıldız`">
            <span class="text-[#B77900]">{{ '★'.repeat(review.rating) }}{{ '☆'.repeat(5 - review.rating) }}</span>
            <span class="text-xs text-[#888888]">{{ formatDate(review.createdAt) }}</span>
          </div>
        </div>
        <BaseButton variant="outline" size="sm" :loading="isDeleting === review.id" @click="handleDelete(review)">
          Yorumu Sil
        </BaseButton>
      </div>
      <p class="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#555555]">{{ review.comment }}</p>
    </article>
  </div>
</template>
