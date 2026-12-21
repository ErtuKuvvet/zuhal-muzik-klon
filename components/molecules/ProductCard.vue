<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Product } from '~/types'
import BaseBadge from '../atoms/BaseBadge.vue'
import BaseIcon from '../atoms/BaseIcon.vue'
import BasePrice from '../atoms/BasePrice.vue'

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
    class="group relative flex h-full flex-col overflow-hidden border border-gray-100 bg-white transition-colors duration-200 hover:border-[#F2C200]"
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
      class="absolute right-3 top-3 z-10 flex cursor-pointer items-center justify-center p-1 text-[#111111] transition-colors hover:text-[#C8102E]"
      @click.prevent.stop="emit('toggle-favorite', product.id)"
    >
      <BaseIcon
        :name="isFavorite ? 'heart-filled' : 'heart'"
        :size="22"
        :class="isFavorite ? 'text-[#C8102E]' : 'text-[#111111]'"
      />
    </button>

    <!-- Product Image -->
    <NuxtLink
      :to="`/product/${product.slug}`"
      class="relative flex aspect-[4/5] min-h-[260px] w-full items-center justify-center bg-white p-5 sm:min-h-[290px]"
      @mousemove="handleImageMove"
      @mouseleave="resetImage"
    >
      <img
        :src="productImages[imageIndex] ?? product.thumbnailUrl"
        :alt="product.name"
        loading="lazy"
        class="h-full w-full object-contain transition-transform duration-300"
        :style="{ transform: isImageHovered ? `scale(${1.04 + imageIndex * 0.035})` : undefined }"
      />
      <span v-if="isImageHovered && productImages.length > 1" class="absolute bottom-2 left-1/2 flex -translate-x-1/2 items-center justify-center gap-1.5" aria-hidden="true">
        <span v-for="(_, index) in productImages" :key="index" class="h-[2px] w-6 transition-colors" :class="index === imageIndex ? 'bg-[#111111]' : 'bg-[#D1D5DB]'" />
      </span>
      <span
        v-if="!product.inStock"
        class="absolute inset-x-3 bottom-3 rounded bg-[#111111]/85 py-1 text-center text-[11px] font-semibold uppercase tracking-wide text-white"
      >
        Tükendi
      </span>
    </NuxtLink>

    <!-- Card Body -->
    <div class="flex flex-1 flex-col items-center px-3 pt-4 text-center">
      <NuxtLink
        :to="`/brand/${product.brandSlug}`"
        class="truncate text-sm font-extrabold uppercase tracking-wide text-[#111111] hover:underline"
      >
        {{ product.brandName }}
      </NuxtLink>

      <NuxtLink
        :to="`/product/${product.slug}`"
        class="mt-2 min-h-[2.5rem] px-3 text-xs leading-snug text-[#333333] line-clamp-2 sm:text-[13px] hover:underline"
      >
        {{ product.name }}
      </NuxtLink>

      <div class="mt-auto flex min-h-[3.25rem] flex-wrap items-baseline justify-center gap-2 px-2 pt-3 text-center">
        <BasePrice
          :amount="product.price"
          :variant="hasDiscount ? 'sale' : 'default'"
          :class="hasDiscount ? '!text-base !font-bold !text-[#C8102E]' : '!text-base !font-extrabold !text-[#111111]'"
        />
        <BasePrice
          v-if="hasDiscount && product.originalPrice !== null"
          :amount="product.originalPrice"
          variant="strikethrough"
          class="!text-sm !text-[#737373]"
        />
      </div>

      <div class="w-full px-5 pb-5 pt-2">
        <button
          type="button"
          :disabled="!product.inStock"
          class="w-full rounded-none bg-[#F2C200] py-3.5 text-sm font-bold tracking-wide text-[#111111] transition-colors hover:bg-[#E0B300] disabled:cursor-not-allowed disabled:opacity-60 md:pointer-events-none md:opacity-0 md:group-hover:pointer-events-auto md:group-hover:opacity-100 md:focus-within:pointer-events-auto md:focus-within:opacity-100"
          @click="emit('add-to-cart', product)"
        >
          {{ product.inStock ? 'SEPETE EKLE' : 'STOKTA YOK' }}
        </button>
      </div>
    </div>
  </article>
</template>
