<script setup lang="ts">
import type { CartItem } from '~/types'
import { formatPrice } from '~/utils/format'

withDefaults(
  defineProps<{
    items: CartItem[]
    subtotal: number
    shippingCost: number
    discountTotal?: number
    total: number
    title?: string
    showItems?: boolean
  }>(),
  {
    discountTotal: 0,
    title: 'Sipariş Özeti',
    showItems: true
  }
)
</script>

<template>
  <aside class="bg-white border border-[#E5E5E5] rounded p-5 space-y-4">
    <h2 class="text-base font-extrabold uppercase tracking-wide text-[#111111] pb-3 border-b border-[#E5E5E5]">
      {{ title }}
    </h2>

    <!-- Optional Items Preview List -->
    <ul
      v-if="showItems && items.length > 0"
      class="divide-y divide-[#F5F5F5] max-h-64 overflow-y-auto pr-1"
    >
      <li
        v-for="item in items"
        :key="`${item.productId}-${item.selectedColor || 'default'}`"
        class="flex items-center gap-3 py-2.5"
      >
        <div class="w-12 h-12 shrink-0 bg-white border border-[#E5E5E5] rounded overflow-hidden flex items-center justify-center">
          <img
            :src="item.thumbnailUrl"
            :alt="item.name"
            class="w-full h-full object-contain p-0.5"
          />
        </div>
        <div class="flex-1 min-w-0">
          <p class="text-xs font-semibold text-[#111111] line-clamp-2 leading-snug">
            {{ item.name }}
          </p>
          <p class="text-[11px] text-[#888888] mt-0.5">
            {{ item.quantity }} adet
            <span v-if="item.selectedColor"> · {{ item.selectedColor }}</span>
          </p>
        </div>
        <BasePrice
          :amount="item.price * item.quantity"
          variant="default"
          class="!text-xs shrink-0"
        />
      </li>
    </ul>

    <BaseDivider v-if="showItems && items.length > 0" />

    <!-- Cost Breakdown -->
    <dl class="space-y-2.5 text-sm">
      <div class="flex items-center justify-between text-[#555555]">
        <dt>Ara Toplam</dt>
        <dd class="font-semibold text-[#111111] tabular-nums">{{ formatPrice(subtotal) }}</dd>
      </div>

      <div v-if="discountTotal > 0" class="flex items-center justify-between text-[#D92027]">
        <dt>İndirim</dt>
        <dd class="font-bold tabular-nums">-{{ formatPrice(discountTotal) }}</dd>
      </div>

      <div class="flex items-center justify-between text-[#555555]">
        <dt>Kargo</dt>
        <dd :class="['font-bold', shippingCost === 0 ? 'text-emerald-700' : 'text-[#111111] tabular-nums']">
          {{ shippingCost === 0 ? 'ÜCRETSİZ' : formatPrice(shippingCost) }}
        </dd>
      </div>

      <BaseDivider />

      <div class="flex items-center justify-between pt-1">
        <dt class="font-extrabold text-[#111111]">
          Genel Toplam
          <span class="block text-[10px] font-normal text-[#888888]">KDV Dahil</span>
        </dt>
        <dd>
          <BasePrice :amount="total" variant="lg" class="!text-xl" />
        </dd>
      </div>
    </dl>

    <!-- Action Slot -->
    <div v-if="$slots.default" class="pt-2">
      <slot />
    </div>

    <p class="flex items-center justify-center gap-1.5 text-[11px] text-[#888888] pt-1">
      <BaseIcon name="shield" :size="14" class="text-emerald-600" />
      <span>256-bit SSL güvenli ödeme altyapısı</span>
    </p>
  </aside>
</template>
