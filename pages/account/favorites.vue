<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import type { Product } from '~/types'
import { useFavoritesStore } from '~/stores/favorites'
import { useProducts } from '~/composables/useProducts'

definePageMeta({ layout: 'account', middleware: ['auth'] })
useSeoMeta({ title: 'Favorilerim | Akor Müzik', description: 'Favorilerinize eklediğiniz ürünleri görüntüleyin.' })

const favoritesStore = useFavoritesStore()
const { getProductByIdOrSlug } = useProducts()
const products = ref<Product[]>([])
const isLoading = ref(true)
const loadError = ref('')

watch(
  () => [...favoritesStore.productIds],
  () => {
    if (favoritesStore.isInitialized && !isLoading.value) void loadFavorites()
  }
)

onMounted(() => {
  void loadFavorites()
})

async function loadFavorites() {
  isLoading.value = true
  loadError.value = ''
  try {
    await favoritesStore.initFavorites()
    const responses = await Promise.all(
      favoritesStore.productIds.map((id) => getProductByIdOrSlug(id))
    )
    products.value = responses
      .filter((response) => response.success && response.data)
      .map((response) => response.data)
  } catch (error) {
    loadError.value = error instanceof Error ? error.message : 'Favoriler yüklenemedi.'
  } finally {
    isLoading.value = false
  }
}

</script>

<template>
  <div class="space-y-5">
    <header>
      <p class="text-xs font-bold uppercase tracking-wider text-[#888888]">Hesap Bilgileri</p>
      <h2 class="mt-1 text-2xl font-black">Favorilerim</h2>
    </header>
    <div v-if="isLoading" role="status">
      <p class="mb-3 text-sm text-[#555555]">Favori ürünleriniz yükleniyor...</p>
      <ProductGrid :products="[]" loading :skeleton-count="4" />
    </div>
    <div v-else-if="loadError" role="alert" class="rounded border border-red-200 bg-white p-4 text-sm text-[#D92027]">
      {{ loadError }} <button type="button" class="font-bold underline" @click="loadFavorites">Tekrar dene</button>
    </div>
    <EmptyState
      v-else-if="products.length === 0"
      icon="heart"
      title="Henüz favoriniz yok"
      description="Beğendiğiniz ürünleri kalp simgesine dokunarak burada saklayabilirsiniz."
      action-label="Ürünleri Keşfet"
      @action="navigateTo('/search')"
    />
    <ProductGrid v-else :products="products" @retry="loadFavorites" @empty-action="navigateTo('/search')" />
  </div>
</template>
