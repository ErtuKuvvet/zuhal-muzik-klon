<script setup lang="ts">
import { computed, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import type { CartItem as CartEntry } from '~/types'
import type { CartItemProps } from '~/components/molecules/CartItem.vue'
import { useCartStore } from '~/stores/cart'
import { SHIPPING_OPTIONS } from '~/utils/constants'
import { formatPrice } from '~/utils/format'
import { useCart } from '~/composables/useCart'

definePageMeta({ layout: 'checkout' })
useSeoMeta({
  title: 'Alışveriş Sepetim | Akor Müzik',
  description: 'Sepetinizdeki ürünleri inceleyin ve güvenli alışverişe devam edin.'
})

const cart = useCart()
const { items, isLoading, isInitialized, totalItems, subtotal, shippingCost, total } =
  storeToRefs(useCartStore())
const freeShippingThreshold = computed(() => SHIPPING_OPTIONS[0]?.freeThreshold ?? 3500)
const remainingForFreeShipping = computed(() =>
  Math.max(0, freeShippingThreshold.value - subtotal.value)
)
const shippingProgress = computed(() =>
  freeShippingThreshold.value > 0
    ? Math.min(100, (subtotal.value / freeShippingThreshold.value) * 100)
    : 100
)

onMounted(() => cart.initCart())

function toCartItem(entry: CartEntry): CartItemProps {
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

async function clearCart() {
  await cart.clearCart()
}
</script>

<template>
  <div class="space-y-6">
    <header class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <p class="text-xs font-bold uppercase tracking-wider text-[#888888]">Alışveriş</p>
        <h1 class="mt-1 text-2xl font-black">Sepetim</h1>
      </div>
      <span class="text-sm text-[#555555]">{{ totalItems }} ürün</span>
    </header>

    <div v-if="!isInitialized || isLoading" class="space-y-3" role="status" aria-live="polite">
      <BaseSkeleton v-for="row in 3" :key="row" width="100%" height="132px" rounded="sm" />
      <p class="text-sm text-[#555555]">Sepetiniz yükleniyor...</p>
    </div>

    <div
      v-else-if="items.length === 0"
      class="space-y-5"
    >
      <EmptyState
        icon="cart"
        title="Sepetiniz şu an boş"
        description="Enstrüman ve ekipmanları keşfederek alışverişe başlayabilirsiniz."
        action-label="Ürünleri Keşfet"
        @action="navigateTo('/search')"
      />
      <NuxtLink to="/search" class="inline-flex text-sm font-bold underline">Alışverişe Devam Et</NuxtLink>
    </div>

    <div v-else class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section class="lg:col-span-8 space-y-3" aria-label="Sepetteki ürünler">
        <div class="flex justify-end">
          <button
            type="button"
            class="text-xs font-semibold text-[#D92027] hover:underline"
            @click="clearCart"
          >
            Sepeti Temizle
          </button>
        </div>

        <CartItem
          v-for="entry in items"
          :key="`${entry.productId}-${entry.selectedColor || 'default'}`"
          :item="toCartItem(entry)"
          @update-quantity="(_, quantity) => cart.updateQuantity(entry.productId, entry.selectedColor, quantity)"
          @remove="() => cart.removeFromCart(entry.productId, entry.selectedColor)"
        />

        <div class="rounded border border-[#E5E5E5] bg-white p-4">
          <div class="flex items-center justify-between gap-3 text-sm">
            <span v-if="remainingForFreeShipping > 0">
              Ücretsiz kargo için {{ formatPrice(remainingForFreeShipping) }} daha ekleyin.
            </span>
            <span v-else class="font-bold text-emerald-700">Ücretsiz kargo kazandınız.</span>
            <BaseIcon name="truck" :size="18" />
          </div>
          <div class="mt-2 h-2 overflow-hidden rounded-full bg-[#E5E5E5]">
            <div class="h-full bg-[#FFD400]" :style="{ width: `${shippingProgress}%` }" />
          </div>
        </div>
      </section>

      <aside class="lg:col-span-4 lg:sticky lg:top-16">
        <CheckoutSummary
          :items="items"
          :subtotal="subtotal"
          :shipping-cost="shippingCost"
          :total="total"
          title="Sepet Özeti"
          :show-items="false"
        >
          <div class="grid gap-2">
            <BaseButton variant="primary" size="md" full-width class="!bg-[#111111] hover:!bg-[#F2C200] hover:!text-[#111111]" @click="navigateTo('/checkout')">
              Siparişi Tamamla
            </BaseButton>
            <BaseButton variant="outline" size="md" full-width @click="navigateTo('/')">
              Alışverişe Devam Et
            </BaseButton>
          </div>
        </CheckoutSummary>
      </aside>
    </div>
  </div>
</template>
