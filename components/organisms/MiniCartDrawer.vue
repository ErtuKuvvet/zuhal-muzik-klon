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

function goToCart() {
  uiStore.closeMiniCart()
  navigateTo('/cart')
}

function goToCheckout() {
  uiStore.closeMiniCart()
  navigateTo('/checkout')
}
</script>

<template>
  <ClientOnly>
    <Teleport to="body">
      <div
        v-if="isMiniCartOpen"
        class="fixed inset-0 z-50"
        role="dialog"
        aria-modal="true"
        aria-label="Mini Sepet"
      >
        <!-- Backdrop -->
        <div
          class="fixed inset-0 bg-black/45 transition-opacity"
          @click="uiStore.closeMiniCart()"
        />

        <!-- Desktop Dropdown Panel / Mobile Full-Height Drawer -->
        <aside
          class="fixed inset-0 flex h-full flex-col overflow-hidden bg-white shadow-2xl sm:inset-auto sm:right-4 sm:top-4 sm:h-auto sm:max-h-[calc(100vh-32px)] sm:w-[400px] sm:rounded sm:border sm:border-[#E5E5E5] lg:right-6 lg:top-[104px]"
        >
          <!-- Header -->
          <div class="flex items-center justify-between px-4 py-3.5 border-b border-[#E5E5E5] bg-white">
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
          <div v-if="isEmpty" class="flex-1 flex items-center justify-center p-6">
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
            <div class="px-4 py-2.5 bg-[#F5F5F5] border-b border-[#E5E5E5]">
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
            <div class="flex-1 overflow-y-auto p-3 space-y-2.5">
              <CartItem
                v-for="entry in items"
                :key="`${entry.productId}-${entry.selectedColor || 'default'}`"
                :item="mapToCartItemProps(entry)"
                compact
                @update-quantity="(_, qty) => updateQuantity(entry.productId, entry.selectedColor, qty)"
                @remove="() => removeFromCart(entry.productId, entry.selectedColor)"
              />
            </div>

            <!-- Summary Footer -->
            <div class="p-4 border-t border-[#E5E5E5] bg-white space-y-3">
              <div class="space-y-1.5 text-xs">
                <div class="flex items-center justify-between text-[#555555]">
                  <span>Ara Toplam</span>
                  <span class="font-semibold text-[#111111] tabular-nums">{{ formatPrice(subtotal) }}</span>
                </div>
                <div class="flex items-center justify-between text-[#555555]">
                  <span>Kargo</span>
                  <span :class="['font-bold', shippingCost === 0 ? 'text-emerald-700' : 'text-[#111111] tabular-nums']">
                    {{ shippingCost === 0 ? 'ÜCRETSİZ' : formatPrice(shippingCost) }}
                  </span>
                </div>
                <BaseDivider class="my-1.5" />
                <div class="flex items-center justify-between text-sm">
                  <span class="font-extrabold text-[#111111]">Toplam <span class="text-[10px] font-normal text-[#888888]">(KDV Dahil)</span></span>
                  <BasePrice :amount="total" variant="default" class="!text-base !font-extrabold" />
                </div>
              </div>

              <div class="grid grid-cols-2 gap-2">
                <BaseButton variant="outline" size="md" full-width @click="goToCart">
                  Sepete Git
                </BaseButton>
                <BaseButton variant="primary" size="md" full-width class="!bg-[#111111] hover:!bg-[#F2C200] hover:!text-[#111111]" @click="goToCheckout">
                  Siparişi Tamamla
                </BaseButton>
              </div>
            </div>
          </template>
        </aside>
      </div>
    </Teleport>
  </ClientOnly>
</template>
