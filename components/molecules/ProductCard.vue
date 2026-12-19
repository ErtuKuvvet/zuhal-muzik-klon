<script setup lang="ts">
import { computed } from 'vue'
import type { Product } from '~/types'
import BaseBadge from '../atoms/BaseBadge.vue'
import BaseIcon from '../atoms/BaseIcon.vue'
import BaseRating from '../atoms/BaseRating.vue'
import BasePrice from '../atoms/BasePrice.vue'
import BaseButton from '../atoms/BaseButton.vue'

const props = withDefaults(
  defineProps<{
    product: Product
    isFavorite?: boolean
  }>(),
  {
    isFavorite: false
  }
)

const emit = defineEmits<{
  'toggle-favorite': [productId: string]
  'quick-view': [product: Product]
  'add-to-cart': [product: Product]
}>()

const hasDiscount = computed(
  () => props.product.originalPrice !== null && props.product.discountPercent > 0
)
</script>

<template>
  <article
    class="group relative flex flex-col bg-white border border-[#E5E5E5] rounded hover:border-[#111111] transition-colors duration-200 overflow-hidden h-full"
  >
    <!-- Top Left Round Badges -->
    <div class="absolute top-2.5 left-2.5 z-10 flex flex-col gap-1.5 pointer-events-none">
      <BaseBadge v-if="hasDiscount" variant="discount" shape="circle" size="sm">
        -%{{ product.discountPercent }}
      </BaseBadge>
      <BaseBadge v-else-if="product.isNew" variant="new" shape="circle" size="sm">
        YENİ
      </BaseBadge>
      <BaseBadge v-else-if="product.isBestSeller" variant="dark" shape="circle" size="sm">
        POP
      </BaseBadge>
    </div>

    <!-- Top Right Favorite Button -->
    <button
      type="button"
      :aria-label="isFavorite ? 'Favorilerden çıkar' : 'Favorilere ekle'"
      :aria-pressed="isFavorite"
      class="absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full bg-white/90 border border-[#E5E5E5] flex items-center justify-center hover:border-[#111111] transition-colors cursor-pointer"
      @click.prevent.stop="emit('toggle-favorite', product.id)"
    >
      <BaseIcon
        :name="isFavorite ? 'heart-filled' : 'heart'"
        :size="16"
        :class="isFavorite ? 'text-[#D92027]' : 'text-[#111111]'"
      />
    </button>

    <!-- Product Image -->
    <NuxtLink
      :to="`/product/${product.slug}`"
      class="relative block bg-white p-4 pt-6 aspect-square overflow-hidden"
    >
      <img
        :src="product.thumbnailUrl"
        :alt="product.name"
        loading="lazy"
        class="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
      />
      <span
        v-if="!product.inStock"
        class="absolute inset-x-3 bottom-3 bg-[#111111]/85 text-white text-[11px] font-semibold uppercase tracking-wide text-center py-1 rounded"
      >
        Tükendi
      </span>
    </NuxtLink>

    <!-- Card Body -->
    <div class="flex flex-col flex-1 px-3.5 pb-3.5 pt-2 border-t border-[#F5F5F5]">
      <NuxtLink
        :to="`/brand/${product.brandSlug}`"
        class="text-[11px] font-extrabold uppercase tracking-wider text-[#D92027] hover:underline truncate"
      >
        {{ product.brandName }}
      </NuxtLink>

      <NuxtLink
        :to="`/product/${product.slug}`"
        class="mt-1 text-[13px] font-medium text-[#111111] leading-snug line-clamp-2 min-h-[2.35rem] hover:underline"
      >
        {{ product.name }}
      </NuxtLink>

      <div class="mt-2">
        <BaseRating :value="product.rating" :review-count="product.reviewCount" size="sm" />
      </div>

      <div class="mt-2.5 flex flex-wrap items-baseline gap-2">
        <BasePrice :amount="product.price" :variant="hasDiscount ? 'sale' : 'default'" class="!text-[15px]" />
        <BasePrice
          v-if="hasDiscount && product.originalPrice !== null"
          :amount="product.originalPrice"
          variant="strikethrough"
        />
      </div>

      <!-- Actions -->
      <div class="mt-auto pt-3 flex items-center gap-1.5">
        <BaseButton
          variant="primary"
          size="sm"
          full-width
          :disabled="!product.inStock"
          @click="emit('add-to-cart', product)"
        >
          <BaseIcon name="cart" :size="14" />
          <span>{{ product.inStock ? 'Sepete Ekle' : 'Stokta Yok' }}</span>
        </BaseButton>
        <button
          type="button"
          class="w-8 h-8 shrink-0 inline-flex items-center justify-center rounded border border-[#E5E5E5] bg-white text-[#111111] hover:border-[#111111] hover:bg-[#F5F5F5] transition-colors cursor-pointer"
          aria-label="Hızlı önizleme"
          title="Hızlı Önizleme"
          @click="emit('quick-view', product)"
        >
          <BaseIcon name="eye" :size="15" />
        </button>
      </div>
    </div>
  </article>
</template>
