<script setup lang="ts">
import { computed } from 'vue'
import BasePrice from '../atoms/BasePrice.vue'
import BaseIcon from '../atoms/BaseIcon.vue'

export interface CartItemProps {
  productId: string
  slug: string
  name: string
  brandName: string
  thumbnailUrl: string
  price: number
  originalPrice?: number | null
  quantity: number
  maxStock: number
  variantLabel?: string
}

const props = withDefaults(
  defineProps<{
    item: CartItemProps
    compact?: boolean
  }>(),
  {
    compact: false
  }
)

const emit = defineEmits<{
  'update-quantity': [productId: string, quantity: number]
  remove: [productId: string]
}>()

const lineTotal = computed(() => props.item.price * props.item.quantity)
const originalLineTotal = computed(() =>
  props.item.originalPrice ? props.item.originalPrice * props.item.quantity : null
)

function decreaseQty() {
  if (props.item.quantity > 1) {
    emit('update-quantity', props.item.productId, props.item.quantity - 1)
  }
}

function increaseQty() {
  if (props.item.quantity < Math.max(1, props.item.maxStock)) {
    emit('update-quantity', props.item.productId, props.item.quantity + 1)
  }
}
</script>

<template>
  <article
    :class="[
      'flex bg-white border border-[#E5E5E5] rounded',
      compact ? 'gap-3 p-3' : 'flex-col sm:flex-row sm:items-center gap-4 p-4'
    ]"
  >
    <NuxtLink
      :to="`/product/${item.slug}`"
      :class="[
        'shrink-0 bg-white border border-[#E5E5E5] rounded overflow-hidden flex items-center justify-center',
        compact ? 'w-16 h-16' : 'w-24 h-24'
      ]"
    >
      <img
        :src="item.thumbnailUrl"
        :alt="item.name"
        class="w-full h-full object-contain p-1"
      />
    </NuxtLink>

    <div class="flex-1 min-w-0">
      <p class="text-[11px] font-bold uppercase tracking-wide text-[#D92027] truncate">
        {{ item.brandName }}
      </p>
      <NuxtLink
        :to="`/product/${item.slug}`"
        :class="[
          'block font-medium text-[#111111] hover:underline line-clamp-2',
          compact ? 'text-xs leading-snug' : 'text-sm mt-0.5'
        ]"
      >
        {{ item.name }}
      </NuxtLink>
      <p v-if="item.variantLabel" class="text-[11px] text-[#888888] mt-0.5">
        {{ item.variantLabel }}
      </p>
      <div v-if="!compact" class="flex items-center gap-2 mt-1.5 text-xs text-[#888888]">
        <span>Birim:</span>
        <BasePrice :amount="item.price" variant="default" class="!text-xs" />
        <BasePrice
          v-if="item.originalPrice && item.originalPrice > item.price"
          :amount="item.originalPrice"
          variant="strikethrough"
        />
      </div>

      <div v-if="compact" class="flex items-center justify-between gap-2 mt-2">
        <div class="inline-flex items-center border border-[#E5E5E5] bg-white rounded overflow-hidden select-none">
          <button
            type="button"
            :disabled="item.quantity <= 1"
            class="inline-flex items-center justify-center w-7 h-7 text-[#111111] hover:bg-[#F5F5F5] disabled:text-[#888888] disabled:cursor-not-allowed transition-colors cursor-pointer"
            aria-label="Adedi azalt"
            @click="decreaseQty"
          >
            <BaseIcon name="minus" :size="12" />
          </button>
          <span class="inline-flex items-center justify-center min-w-[28px] h-7 text-xs px-1.5 font-semibold text-[#111111] tabular-nums border-x border-[#E5E5E5]">
            {{ item.quantity }}
          </span>
          <button
            type="button"
            :disabled="item.quantity >= Math.max(1, item.maxStock)"
            class="inline-flex items-center justify-center w-7 h-7 text-[#111111] hover:bg-[#F5F5F5] disabled:text-[#888888] disabled:cursor-not-allowed transition-colors cursor-pointer"
            aria-label="Adedi artır"
            @click="increaseQty"
          >
            <BaseIcon name="plus" :size="12" />
          </button>
        </div>
        <BasePrice :amount="lineTotal" variant="default" class="!text-xs" />
      </div>
    </div>

    <div
      v-if="!compact"
      class="flex items-center justify-between sm:justify-end gap-5 sm:shrink-0"
    >
      <div class="inline-flex items-center border border-[#E5E5E5] bg-white rounded overflow-hidden select-none">
        <button
          type="button"
          :disabled="item.quantity <= 1"
          class="inline-flex items-center justify-center w-9 h-9 text-[#111111] hover:bg-[#F5F5F5] disabled:text-[#888888] disabled:cursor-not-allowed transition-colors cursor-pointer"
          aria-label="Adedi azalt"
          @click="decreaseQty"
        >
          <BaseIcon name="minus" :size="14" />
        </button>
        <span class="inline-flex items-center justify-center min-w-[38px] h-9 text-sm px-2 font-semibold text-[#111111] tabular-nums border-x border-[#E5E5E5]">
          {{ item.quantity }}
        </span>
        <button
          type="button"
          :disabled="item.quantity >= Math.max(1, item.maxStock)"
          class="inline-flex items-center justify-center w-9 h-9 text-[#111111] hover:bg-[#F5F5F5] disabled:text-[#888888] disabled:cursor-not-allowed transition-colors cursor-pointer"
          aria-label="Adedi artır"
          @click="increaseQty"
        >
          <BaseIcon name="plus" :size="14" />
        </button>
      </div>
      <div class="text-right min-w-[96px]">
        <BasePrice :amount="lineTotal" :variant="originalLineTotal ? 'sale' : 'default'" class="!text-base" />
        <BasePrice
          v-if="originalLineTotal && originalLineTotal > lineTotal"
          :amount="originalLineTotal"
          variant="strikethrough"
          class="block"
        />
      </div>
      <button
        type="button"
        class="p-2 text-[#888888] hover:text-[#D92027] hover:bg-[#F5F5F5] rounded transition-colors cursor-pointer"
        aria-label="Ürünü sepetten çıkar"
        @click="emit('remove', item.productId)"
      >
        <BaseIcon name="trash" :size="18" />
      </button>
    </div>

    <button
      v-else
      type="button"
      class="self-start p-1 text-[#888888] hover:text-[#D92027] transition-colors cursor-pointer shrink-0"
      aria-label="Ürünü kaldır"
      @click="emit('remove', item.productId)"
    >
      <BaseIcon name="close" :size="14" />
    </button>
  </article>
</template>
