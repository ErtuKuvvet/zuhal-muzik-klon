<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount } from 'vue'
import { storeToRefs } from 'pinia'
import { SHIPPING_OPTIONS } from '~/utils/constants'
import { formatPrice } from '~/utils/format'
import { useUiStore } from '~/stores/ui'
import { useCart } from '~/composables/useCart'
import type { CartItemProps } from '~/components/molecules/CartItem.vue'
import type { CartItem } from '~/types'

const uiStore = useUiStore()
const { isMiniCartOpen } = storeToRefs(uiStore)
const { items, totalItems, subtotal, shippingCost, total, isEmpty, updateQuantity, removeFromCart } =
  useCart()

const freeShippingThreshold = computed(() => SHIPPING_OPTIONS[0]?.freeThreshold ?? 3500)
const remainingForFreeShipping = computed(() =>
  Math.max(0, freeShippingThreshold.value - subtotal.value)
)
const freeShippingProgress = computed(() => {
  if (freeShippingThreshold.value <= 0) return 100
  return Math.min(100, Math.round((subtotal.value / freeShippingThreshold.value) * 100))
})

function mapToCartItemProps(entry: CartItem): CartItemProps {
  return {
    productId: entry.productId,
    slug: entry.slug,
    name: entry.name,
    brandName: entry.brandName,
    thumbnailUrl: entry.thumbnailUrl,
    price: entry.price,
    originalPrice: entry.originalPrice,
    quantity: entry.quantity,
    maxStock: entry.maxStock,
    variantLabel: entry.selectedColor ? `Renk: ${entry.selectedColor}` : undefined
  }
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && isMiniCartOpen.value) {
    uiStore.closeMiniCart()
  }
}

onMounted(() => {
  document.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  document.removeEventListener('keydown', handleKeydown)
})

function goToCheckout() {
  uiStore.closeMiniCart()
  navigateTo('/checkout')
}
</script>

<template>
  <ClientOnly>
    <Teleport to="body">
      <Transition name="mini-cart-overlay" appear>
        <div
          v-if="isMiniCartOpen"
          class="fixed inset-0 z-50"
          role="dialog"
          aria-modal="true"
          aria-label="Mini Sepet"
        >
        <!-- Backdrop -->
        <div
          class="fixed inset-0 bg-black/50"
          @click="uiStore.closeMiniCart()"
        />

        <!-- Compact quick-preview panel -->
        <aside
          class="mini-cart-panel fixed inset-y-0 right-0 z-10 flex h-dvh w-full flex-col overflow-hidden bg-white shadow-2xl sm:w-[44vw] sm:min-w-[460px] sm:max-w-[680px]"
        >
          <!-- Header -->
          <div class="flex shrink-0 items-center justify-between border-b border-[#E5E5E5] bg-white px-6 py-3.5 sm:px-8">
            <div class="flex items-baseline gap-2">
              <h2 class="text-base font-black uppercase tracking-tight text-[#111111]">
                Sepetim
              </h2>
              <span class="text-[11px] font-semibold uppercase text-[#888888]">
                Hızlı Önizleme ({{ totalItems }})
              </span>
            </div>
            <button
              type="button"
              class="p-1.5 rounded text-[#111111] hover:bg-[#F5F5F5] transition-colors cursor-pointer"
              aria-label="Sepeti kapat"
              @click="uiStore.closeMiniCart()"
            >
              <BaseIcon name="close" :size="20" />
            </button>
          </div>

          <!-- Empty State -->
          <div v-if="isEmpty" class="flex min-h-0 flex-1 items-center justify-center p-6">
            <EmptyState
              icon="cart"
              title="Sepetiniz şu an boş"
              description="Beğendiğiniz enstrüman ve ekipmanları sepetinize ekleyerek hemen alışverişe başlayın."
              action-label="Ürünleri Keşfet"
              class="w-full"
              @action="uiStore.closeMiniCart(); navigateTo('/search')"
            />
          </div>

          <!-- Filled State -->
          <template v-else>
            <!-- Free Shipping Progress -->
            <div class="shrink-0 border-b border-[#E5E5E5] bg-[#F5F5F5] px-6 py-2.5 sm:px-8">
              <div class="flex items-center gap-2 text-xs text-[#111111]">
                <BaseIcon name="truck" :size="15" class="shrink-0" />
                <span v-if="remainingForFreeShipping > 0">
                  Ücretsiz kargo için <strong>{{ formatPrice(remainingForFreeShipping) }}</strong> daha ekleyin.
                </span>
                <span v-else class="font-bold text-emerald-700">
                  Tebrikler! Ücretsiz kargo kazandınız.
                </span>
              </div>
              <div class="mt-1.5 w-full h-1.5 bg-[#E5E5E5] rounded-full overflow-hidden">
                <div
                  class="h-full bg-[#FFD400] transition-all duration-300"
                  :style="{ width: `${freeShippingProgress}%` }"
                />
              </div>
            </div>

            <!-- Items List -->
            <div class="min-h-0 flex-1 space-y-2.5 overflow-y-auto px-6 py-3 sm:px-8">
              <CartItem
                v-for="entry in items"
                :key="`${entry.productId}-${entry.selectedColor || 'default'}`"
                :item="mapToCartItemProps(entry)"
                compact
                class="mini-cart-item"
                @update-quantity="(_, qty) => updateQuantity(entry.productId, entry.selectedColor, qty)"
                @remove="() => removeFromCart(entry.productId, entry.selectedColor)"
              />
            </div>

            <!-- Summary Footer -->
            <div class="mt-auto shrink-0 space-y-3 border-t border-[#E5E5E5] bg-white px-6 py-4 sm:px-8">
              <div class="space-y-1.5 border-y border-[#E5E5E5] py-2 text-xs">
                <div class="flex items-center justify-between text-[#555555]">
                  <span class="font-semibold uppercase tracking-wide">Ara Toplam</span>
                  <span class="font-semibold text-[#111111] tabular-nums">{{ formatPrice(subtotal) }}</span>
                </div>
                <div class="flex items-center justify-between text-[#555555]">
                  <span class="font-semibold uppercase tracking-wide">Kargo</span>
                  <span :class="['font-bold', shippingCost === 0 ? 'text-emerald-700' : 'text-[#111111] tabular-nums']">
                    {{ shippingCost === 0 ? 'ÜCRETSİZ' : formatPrice(shippingCost) }}
                  </span>
                </div>
                <div class="flex items-center justify-between text-sm">
                  <span class="font-extrabold uppercase text-[#111111]">Toplam <span class="text-[10px] font-normal normal-case text-[#888888]">(KDV Dahil)</span></span>
                  <BasePrice :amount="total" variant="default" class="!text-base !font-extrabold" />
                </div>
              </div>

              <BaseButton
                variant="primary"
                size="md"
                full-width
                class="!border-[#111111] !bg-[#111111] !text-white transition-colors hover:!border-[#111111] hover:!bg-white hover:!text-[#111111]"
                @click="goToCheckout"
              >
                ALIŞVERİŞİ TAMAMLA
              </BaseButton>
            </div>
          </template>
        </aside>
        </div>
      </Transition>
    </Teleport>
  </ClientOnly>
</template>

<style scoped>
.mini-cart-overlay-enter-active,
.mini-cart-overlay-leave-active {
  transition: opacity 280ms ease;
}

.mini-cart-overlay-enter-from,
.mini-cart-overlay-leave-to {
  opacity: 0;
}

.mini-cart-overlay-enter-active .mini-cart-panel,
.mini-cart-overlay-leave-active .mini-cart-panel {
  transition: transform 280ms ease;
}

.mini-cart-overlay-enter-from .mini-cart-panel,
.mini-cart-overlay-leave-to .mini-cart-panel {
  transform: translateX(100%);
}

.mini-cart-item :deep(> a:first-child) {
  width: 5rem;
  height: 5rem;
}

@media (min-width: 640px) {
  .mini-cart-item :deep(> a:first-child) {
    width: 6rem;
    height: 6rem;
  }
}
</style>
