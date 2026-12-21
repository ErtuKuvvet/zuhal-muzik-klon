<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import type { Product } from '~/types'
import { useFavoritesStore } from '~/stores/favorites'
import { useUiStore } from '~/stores/ui'
import { useCart } from '~/composables/useCart'
import { useToast } from '~/composables/useToast'

const props = withDefaults(
  defineProps<{
    products: Product[]
    columns?: 4 | 5
    loading?: boolean
    error?: string | null
    skeletonCount?: number
    emptyTitle?: string
    emptyDescription?: string
    emptyActionLabel?: string
  }>(),
  {
    columns: 4,
    loading: false,
    error: null,
    skeletonCount: 8,
    emptyTitle: 'Ürün bulunamadı',
    emptyDescription: 'Arama kriterlerinize veya seçili filtrelere uygun ürün bulunmuyor.',
    emptyActionLabel: ''
  }
)

const emit = defineEmits<{
  retry: []
  'empty-action': []
}>()

const favoritesStore = useFavoritesStore()
const uiStore = useUiStore()
const { addToCart } = useCart()
const toast = useToast()

const isMounted = ref(false)
onMounted(() => {
  isMounted.value = true
})

const gridClass = computed(() =>
  props.columns === 5
    ? 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4'
    : 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4'
)

function checkFavorite(productId: string): boolean {
  return isMounted.value && favoritesStore.isFavorite(productId)
}

async function handleToggleFavorite(productId: string) {
  const added = await favoritesStore.toggleFavorite(productId)
  if (added) {
    toast.success('Favorilere eklendi')
  } else {
    toast.info('Favorilerden çıkarıldı')
  }
}

async function handleAddToCart(product: Product) {
  await addToCart(product, { quantity: 1 })
}

function handleQuickView(product: Product) {
  uiStore.openQuickView(product)
}
</script>

<template>
  <div class="w-full">
    <!-- Loading Skeleton Grid -->
    <div v-if="loading" :class="gridClass">
      <div
        v-for="idx in skeletonCount"
        :key="idx"
        class="border border-[#E5E5E5] rounded bg-white p-3.5 space-y-3"
      >
        <BaseSkeleton width="100%" height="180px" rounded="sm" />
        <BaseSkeleton width="45%" height="12px" />
        <BaseSkeleton width="90%" height="14px" />
        <BaseSkeleton width="60%" height="14px" />
        <BaseSkeleton width="50%" height="18px" />
        <BaseSkeleton width="100%" height="34px" />
      </div>
    </div>

    <!-- Error State -->
    <div
      v-else-if="error"
      class="flex flex-col items-center justify-center text-center py-12 px-6 bg-white border border-[#D92027]/30 rounded"
    >
      <div class="w-12 h-12 rounded-full bg-[#D92027]/10 text-[#D92027] flex items-center justify-center mb-3">
        <BaseIcon name="alert" :size="24" />
      </div>
      <h3 class="text-base font-bold text-[#111111]">Ürünler yüklenemedi</h3>
      <p class="mt-1 text-sm text-[#555555] max-w-md">{{ error }}</p>
      <BaseButton variant="primary" size="sm" class="mt-4" @click="emit('retry')">
        <BaseIcon name="refresh" :size="15" />
        <span>Tekrar Dene</span>
      </BaseButton>
    </div>

    <!-- Empty State -->
    <EmptyState
      v-else-if="products.length === 0"
      icon="package"
      :title="emptyTitle"
      :description="emptyDescription"
      :action-label="emptyActionLabel"
      @action="emit('empty-action')"
    />

    <!-- Product Cards Grid -->
    <div v-else :class="gridClass">
      <ProductCard
        v-for="product in products"
        :key="product.id"
        :product="product"
        :is-favorite="checkFavorite(product.id)"
        @toggle-favorite="handleToggleFavorite"
        @quick-view="handleQuickView"
        @add-to-cart="handleAddToCart"
      />
    </div>
  </div>
</template>
