<script setup lang="ts">
import { computed, ref } from 'vue'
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
const imageIndex = ref(0)
const isImageHovered = ref(false)
const productImages = computed(() =>
  props.product.images.length > 0 ? props.product.images : [props.product.thumbnailUrl]
)

function handleImageMove(event: MouseEvent) {
  if (productImages.value.length < 2) return
  const bounds = (event.currentTarget as HTMLElement).getBoundingClientRect()
  const position = Math.min(0.999, Math.max(0, (event.clientX - bounds.left) / bounds.width))
  imageIndex.value = Math.floor(position * productImages.value.length)
  isImageHovered.value = true
}

function resetImage() {
  imageIndex.value = 0
  isImageHovered.value = false
}
</script>

<template>
  <article
    class="group relative flex h-full flex-col overflow-hidden rounded border border-[#E5E5E5] bg-white transition-all duration-200 hover:border-[#D5D5D5] hover:shadow-md"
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
      class="relative block aspect-[4/3] overflow-hidden border-b border-[#F5F5F5] bg-[#F5F5F5] p-4 pt-6"
      @mousemove="handleImageMove"
      @mouseleave="resetImage"
    >
      <img
        :src="productImages[imageIndex] ?? product.thumbnailUrl"
        :alt="product.name"
        loading="lazy"
        class="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
        :style="{ transform: isImageHovered ? `scale(${1.04 + imageIndex * 0.035})` : undefined }"
      />
      <span v-if="isImageHovered && productImages.length > 1" class="absolute inset-x-4 bottom-1 flex gap-1" aria-hidden="true">
        <span v-for="(_, index) in productImages" :key="index" class="h-0.5 flex-1 transition-colors" :class="index === imageIndex ? 'bg-[#D92027]' : 'bg-[#D5D5D5]'" />
      </span>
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
          variant="outline"
          size="sm"
          full-width
          :disabled="!product.inStock"
          class="!font-medium tracking-normal hover:!border-[#F2C200] hover:!bg-[#F2C200] hover:!text-[#111111]"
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
