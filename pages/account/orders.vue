<script setup lang="ts">
import { onMounted, ref } from 'vue'
import type { Order } from '~/types'
import { formatDate, formatPrice, getOrderStatusLabel } from '~/utils/format'
import { useUserData } from '~/composables/useUserData'

definePageMeta({ layout: 'account', middleware: ['auth'] })
useSeoMeta({ title: 'Siparişlerim | Akor Müzik', description: 'Akor Müzik sipariş geçmişinizi görüntüleyin.' })

const { fetchOrders } = useUserData()
const orders = ref<Order[]>([])
const isLoading = ref(true)
const loadError = ref('')
const expandedOrderIds = ref<string[]>([])

onMounted(() => {
  void loadOrders()
})

async function loadOrders() {
  isLoading.value = true
  loadError.value = ''
  try {
    orders.value = await fetchOrders()
  } catch (error) {
    loadError.value = error instanceof Error ? error.message : 'Siparişler yüklenemedi.'
  } finally {
    isLoading.value = false
  }
}

function toggleOrder(orderId: string) {
  expandedOrderIds.value = expandedOrderIds.value.includes(orderId)
    ? expandedOrderIds.value.filter((id) => id !== orderId)
    : [...expandedOrderIds.value, orderId]
}
</script>

<template>
  <div class="space-y-5">
    <header>
      <p class="text-xs font-bold uppercase tracking-wider text-[#888888]">Hesap Bilgileri</p>
      <h2 class="mt-1 text-2xl font-black">Siparişlerim</h2>
    </header>
    <div v-if="isLoading" class="space-y-3" role="status">
      <BaseSkeleton v-for="row in 2" :key="row" width="100%" height="112px" rounded="sm" />
      <p class="text-sm text-[#555555]">Siparişleriniz yükleniyor...</p>
    </div>
    <div v-else-if="loadError" role="alert" class="rounded border border-red-200 bg-white p-4 text-sm text-[#D92027]">
      {{ loadError }} <button type="button" class="font-bold underline" @click="loadOrders">Tekrar dene</button>
    </div>
    <EmptyState
      v-else-if="orders.length === 0"
      icon="package"
      title="Henüz siparişiniz yok"
      description="İlk siparişinizi vermek için ürünleri keşfedin."
      action-label="Alışverişe Başla"
      @action="navigateTo('/search')"
    />
    <article v-for="order in orders" v-else :key="order.id" class="overflow-hidden rounded border border-[#E5E5E5] bg-white">
      <div class="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5">
        <div>
          <p class="text-xs text-[#888888]">Sipariş numarası</p>
          <p class="font-extrabold">{{ order.orderNumber }}</p>
          <p class="mt-1 text-xs text-[#555555]">{{ formatDate(order.createdAt, true) }} · {{ order.items.length }} ürün</p>
        </div>
        <div class="flex items-center gap-3">
          <BaseBadge :variant="order.status === 'cancelled' ? 'discount' : 'accent'" shape="square">
            {{ getOrderStatusLabel(order.status) }}
          </BaseBadge>
          <span class="text-sm font-black">{{ formatPrice(order.totalAmount) }}</span>
          <button type="button" class="text-xs font-bold underline" :aria-expanded="expandedOrderIds.includes(order.id)" @click="toggleOrder(order.id)">
            {{ expandedOrderIds.includes(order.id) ? 'Detayları gizle' : 'Detaylar' }}
          </button>
        </div>
      </div>
      <ul v-if="expandedOrderIds.includes(order.id)" class="divide-y divide-[#E5E5E5] border-t border-[#E5E5E5] px-4 sm:px-5">
        <li v-for="item in order.items" :key="item.productId" class="flex items-center justify-between gap-3 py-3">
          <NuxtLink :to="`/product/${item.slug}`" class="flex min-w-0 items-center gap-3 hover:underline">
            <img :src="item.thumbnailUrl" :alt="item.name" class="h-12 w-12 rounded border border-[#E5E5E5] object-contain">
            <span class="min-w-0">
              <span class="block truncate text-sm font-semibold">{{ item.name }}</span>
              <span class="text-xs text-[#888888]">{{ item.quantity }} adet</span>
            </span>
          </NuxtLink>
          <span class="shrink-0 text-sm font-bold">{{ formatPrice(item.lineTotal) }}</span>
        </li>
      </ul>
    </article>
  </div>
</template>
