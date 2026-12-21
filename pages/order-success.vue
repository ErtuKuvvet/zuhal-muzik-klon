<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import type { Order } from '~/types'
import { formatDate, formatPrice, getOrderStatusLabel } from '~/utils/format'
import { useUserData } from '~/composables/useUserData'

definePageMeta({ layout: 'checkout', middleware: ['auth'] })
useSeoMeta({
  title: 'Siparişiniz Alındı | Akor Müzik',
  description: 'Sipariş onay ve teslimat bilgilerinizi görüntüleyin.'
})

const route = useRoute()
const { fetchOrderById, fetchOrders } = useUserData()
const order = ref<Order | null>(null)
const isLoading = ref(true)
const loadError = ref('')
const orderId = computed(() => typeof route.query.orderId === 'string' ? route.query.orderId : '')

onMounted(() => {
  void loadOrder()
})

async function loadOrder() {
  isLoading.value = true
  loadError.value = ''
  try {
    if (orderId.value) {
      order.value = await fetchOrderById(orderId.value)
    } else {
      order.value = (await fetchOrders())[0] ?? null
    }
    if (!order.value) loadError.value = 'Bu hesapta gösterilecek bir sipariş bulunamadı.'
  } catch (error) {
    loadError.value = error instanceof Error ? error.message : 'Sipariş bilgileri yüklenemedi.'
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <section class="mx-auto max-w-3xl space-y-6">
    <div class="text-center">
      <div class="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
        <BaseIcon name="check" :size="32" />
      </div>
      <p class="mt-4 text-xs font-bold uppercase tracking-wider text-emerald-700">Sipariş alındı</p>
      <h1 class="mt-1 text-2xl font-black">Teşekkür ederiz!</h1>
    </div>

    <div v-if="isLoading" class="space-y-3" role="status">
      <BaseSkeleton width="100%" height="220px" rounded="sm" />
      <p class="text-center text-sm text-[#555555]">Sipariş bilgileriniz yükleniyor...</p>
    </div>
    <div v-else-if="loadError" role="alert" class="rounded border border-red-200 bg-white p-5 text-center text-sm text-[#D92027]">
      {{ loadError }}
      <button type="button" class="ml-2 font-bold underline" @click="loadOrder">Tekrar dene</button>
    </div>

    <template v-else-if="order">
      <article class="space-y-5 rounded border border-[#E5E5E5] bg-white p-5 sm:p-7">
        <div class="flex flex-wrap items-start justify-between gap-3 border-b border-[#E5E5E5] pb-4">
          <div>
            <p class="text-xs text-[#888888]">Sipariş numarası</p>
            <p class="mt-1 text-lg font-black">{{ order.orderNumber }}</p>
          </div>
          <BaseBadge variant="accent" shape="square">{{ getOrderStatusLabel(order.status) }}</BaseBadge>
        </div>
        <p class="text-sm text-[#555555]">Sipariş tarihi: <strong class="text-[#111111]">{{ formatDate(order.createdAt, true) }}</strong></p>

        <section>
          <h2 class="mb-2 text-sm font-extrabold uppercase">Teslimat adresi</h2>
          <div class="rounded bg-[#F5F5F5] p-3 text-sm">
            <p class="font-bold">{{ order.shippingAddress.fullName }} · {{ order.shippingAddress.title }}</p>
            <p>{{ order.shippingAddress.neighborhood }} {{ order.shippingAddress.streetAddress }}, {{ order.shippingAddress.district }} / {{ order.shippingAddress.city }} {{ order.shippingAddress.postalCode }}</p>
            <p>{{ order.shippingAddress.phone }}</p>
          </div>
        </section>

        <section>
          <h2 class="mb-2 text-sm font-extrabold uppercase">Sipariş kalemleri</h2>
          <ul class="divide-y divide-[#E5E5E5]">
            <li v-for="item in order.items" :key="item.productId" class="flex items-center justify-between gap-4 py-3">
              <NuxtLink :to="`/product/${item.slug}`" class="flex min-w-0 items-center gap-3 hover:underline">
                <img :src="item.thumbnailUrl" :alt="item.name" class="h-14 w-14 rounded border border-[#E5E5E5] object-contain">
                <span class="min-w-0">
                  <span class="block truncate text-sm font-semibold">{{ item.name }}</span>
                  <span class="text-xs text-[#888888]">{{ item.quantity }} adet</span>
                </span>
              </NuxtLink>
              <span class="shrink-0 text-sm font-bold">{{ formatPrice(item.lineTotal) }}</span>
            </li>
          </ul>
        </section>

        <dl class="space-y-2 border-t border-[#E5E5E5] pt-4 text-sm">
          <div class="flex justify-between"><dt>Ara toplam</dt><dd>{{ formatPrice(order.subtotal) }}</dd></div>
          <div v-if="order.discountTotal > 0" class="flex justify-between text-[#D92027]"><dt>İndirim</dt><dd>-{{ formatPrice(order.discountTotal) }}</dd></div>
          <div class="flex justify-between"><dt>Kargo</dt><dd>{{ order.shippingFee ? formatPrice(order.shippingFee) : 'Ücretsiz' }}</dd></div>
          <div class="flex justify-between border-t border-[#E5E5E5] pt-2 text-base font-black"><dt>Toplam</dt><dd>{{ formatPrice(order.totalAmount) }}</dd></div>
        </dl>
      </article>
      <div class="flex flex-wrap justify-center gap-3">
        <BaseButton variant="outline" size="md" @click="navigateTo('/account/orders')">Siparişlerim</BaseButton>
        <BaseButton variant="primary" size="md" @click="navigateTo('/')">Alışverişe Dön</BaseButton>
      </div>
    </template>
  </section>
</template>
