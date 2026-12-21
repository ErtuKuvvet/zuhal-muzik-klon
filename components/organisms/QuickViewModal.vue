<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { storeToRefs } from 'pinia'
import { useUiStore } from '~/stores/ui'
import { useFavoritesStore } from '~/stores/favorites'
import { useCart } from '~/composables/useCart'
import { useToast } from '~/composables/useToast'

interface ColorOption {
  name: string
  hex: string
}

const COLOR_OPTIONS: ColorOption[] = [
  { name: 'Siyah', hex: '#111111' },
  { name: 'Beyaz', hex: '#F5F5F5' },
  { name: 'Doğal Ahşap', hex: '#B57B45' },
  { name: 'Gül Ağacı', hex: '#6E2C27' }
]

const uiStore = useUiStore()
const { quickViewProduct } = storeToRefs(uiStore)
const favoritesStore = useFavoritesStore()
const { addToCart } = useCart()
const toast = useToast()

const quantity = ref(1)
const selectedColor = ref(COLOR_OPTIONS[0].name)

watch(quickViewProduct, (product) => {
  if (product) {
    quantity.value = 1
    selectedColor.value = COLOR_OPTIONS[0].name
  }
})

const hasDiscount = computed(() =>
  Boolean(
    quickViewProduct.value &&
      quickViewProduct.value.originalPrice !== null &&
      quickViewProduct.value.discountPercent > 0
  )
)

const isFav = computed(() =>
  quickViewProduct.value ? favoritesStore.isFavorite(quickViewProduct.value.id) : false
)

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && quickViewProduct.value) {
    uiStore.closeQuickView()
  }
}

onMounted(() => {
  document.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', handleKeydown)
})

async function handleAddToCart() {
  const product = quickViewProduct.value
  if (!product) return
  await addToCart(product, {
    quantity: quantity.value,
    selectedColor: selectedColor.value,
    openMiniCart: true
  })
  uiStore.closeQuickView()
}

async function handleToggleFavorite() {
  const product = quickViewProduct.value
  if (!product) return
  const added = await favoritesStore.toggleFavorite(product.id)
  if (added) {
    toast.success('Favorilere eklendi', product.name)
  } else {
    toast.info('Favorilerden çıkarıldı')
  }
}

function goToProductDetail() {
  const product = quickViewProduct.value
  if (!product) return
  uiStore.closeQuickView()
  navigateTo(`/product/${product.slug}`)
}
</script>

<template>
  <ClientOnly>
    <Teleport to="body">
      <div
        v-if="quickViewProduct"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
        role="dialog"
        aria-modal="true"
        :aria-label="quickViewProduct.name"
      >
        <div
          class="fixed inset-0 bg-black/55 transition-opacity"
          @click="uiStore.closeQuickView()"
        />

        <div class="relative w-full max-w-3xl max-h-[92vh] overflow-y-auto bg-white border border-[#E5E5E5] rounded shadow-2xl">
          <!-- Close Button -->
          <button
            type="button"
            class="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-white border border-[#E5E5E5] text-[#111111] flex items-center justify-center hover:bg-[#111111] hover:text-white transition-colors cursor-pointer"
            aria-label="Önizlemeyi kapat"
            @click="uiStore.closeQuickView()"
          >
            <BaseIcon name="close" :size="18" />
          </button>

          <div class="grid grid-cols-1 md:grid-cols-2">
            <!-- Image Column -->
            <div class="relative bg-white p-6 flex items-center justify-center border-b md:border-b-0 md:border-r border-[#E5E5E5] aspect-square md:aspect-auto">
              <div class="absolute top-4 left-4 flex flex-col gap-1.5">
                <BaseBadge v-if="hasDiscount" variant="discount" shape="circle" size="md">
                  -%{{ quickViewProduct.discountPercent }}
                </BaseBadge>
                <BaseBadge v-else-if="quickViewProduct.isNew" variant="new" shape="pill">
                  YENİ
                </BaseBadge>
              </div>
              <img
                :src="quickViewProduct.thumbnailUrl"
                :alt="quickViewProduct.name"
                class="w-full max-h-[340px] object-contain"
              />
            </div>

            <!-- Details Column -->
            <div class="p-6 flex flex-col">
              <p class="text-xs font-extrabold uppercase tracking-wider text-[#D92027]">
                {{ quickViewProduct.brandName }}
              </p>
              <h2 class="mt-1 text-lg font-bold text-[#111111] leading-snug pr-8">
                {{ quickViewProduct.name }}
              </h2>

              <div class="mt-2 flex items-center flex-wrap gap-3 text-xs text-[#888888]">
                <span>SKU: {{ quickViewProduct.sku }}</span>
                <BaseBadge :variant="quickViewProduct.inStock ? 'instock' : 'danger'" shape="square">
                  {{ quickViewProduct.inStock ? `Stokta (${quickViewProduct.stock})` : 'Tükendi' }}
                </BaseBadge>
              </div>

              <div class="mt-2.5">
                <BaseRating
                  :value="quickViewProduct.rating"
                  :review-count="quickViewProduct.reviewCount"
                  show-value
                  size="md"
                />
              </div>

              <!-- Price -->
              <div class="mt-4 flex items-baseline gap-2.5">
                <BasePrice
                  :amount="quickViewProduct.price"
                  :variant="hasDiscount ? 'sale' : 'lg'"
                  class="!text-2xl !font-extrabold"
                />
                <BasePrice
                  v-if="hasDiscount && quickViewProduct.originalPrice !== null"
                  :amount="quickViewProduct.originalPrice"
                  variant="strikethrough"
                  class="!text-sm"
                />
              </div>

              <p class="mt-3 text-xs text-[#555555] leading-relaxed line-clamp-2">
                {{ quickViewProduct.shortDescription }}
              </p>

              <!-- Color Variant Selector -->
              <div class="mt-4 space-y-2">
                <p class="text-[11px] font-bold uppercase tracking-wide text-[#111111]">
                  Renk: <span class="font-medium text-[#555555]">{{ selectedColor }}</span>
                </p>
                <div class="flex items-center gap-2">
                  <button
                    v-for="color in COLOR_OPTIONS"
                    :key="color.name"
                    type="button"
                    :title="color.name"
                    :aria-label="color.name"
                    :aria-pressed="selectedColor === color.name"
                    :class="[
                      'w-7 h-7 rounded-full border-2 transition-transform cursor-pointer',
                      selectedColor === color.name
                        ? 'border-[#111111] scale-110 ring-2 ring-[#FFD400]'
                        : 'border-[#E5E5E5] hover:border-[#888888]'
                    ]"
                    :style="{ backgroundColor: color.hex }"
                    @click="selectedColor = color.name"
                  />
                </div>
              </div>

              <!-- Quantity & Actions -->
              <div class="mt-auto pt-5 space-y-3">
                <div class="flex items-center gap-2.5">
                  <QuantitySelector
                    v-model="quantity"
                    :min="1"
                    :max="Math.max(1, quickViewProduct.stock)"
                    :disabled="!quickViewProduct.inStock"
                  />
                  <BaseButton
                    variant="primary"
                    size="md"
                    full-width
                    :disabled="!quickViewProduct.inStock"
                    @click="handleAddToCart"
                  >
                    <BaseIcon name="cart" :size="16" />
                    <span>{{ quickViewProduct.inStock ? 'Sepete Ekle' : 'Stokta Yok' }}</span>
                  </BaseButton>
                  <button
                    type="button"
                    :aria-label="isFav ? 'Favorilerden çıkar' : 'Favorilere ekle'"
                    class="w-10 h-10 shrink-0 inline-flex items-center justify-center rounded border border-[#E5E5E5] hover:border-[#111111] transition-colors cursor-pointer"
                    @click="handleToggleFavorite"
                  >
                    <BaseIcon
                      :name="isFav ? 'heart-filled' : 'heart'"
                      :size="18"
                      :class="isFav ? 'text-[#D92027]' : 'text-[#111111]'"
                    />
                  </button>
                </div>

                <BaseButton variant="outline" size="sm" full-width @click="goToProductDetail">
                  <span>Ürün Detayına Git</span>
                  <BaseIcon name="arrow-right" :size="15" />
                </BaseButton>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Teleport>
  </ClientOnly>
</template>
