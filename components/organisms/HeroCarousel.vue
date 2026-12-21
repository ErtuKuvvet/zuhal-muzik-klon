<script setup lang="ts">
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import type { Banner } from '~/types'

const props = withDefaults(
  defineProps<{
    banners: Banner[]
    loading?: boolean
    autoplayInterval?: number
  }>(),
  {
    loading: false,
    autoplayInterval: 5500
  }
)

const activeIndex = ref(0)
const isPaused = ref(false)
let timer: ReturnType<typeof setInterval> | null = null

const activeBanners = computed(() =>
  props.banners.filter((item) => item.isActive)
)

const hasMultiple = computed(() => activeBanners.value.length > 1)

watch(
  () => activeBanners.value.length,
  (len) => {
    if (activeIndex.value >= len) {
      activeIndex.value = 0
    }
  }
)

function goToSlide(index: number) {
  const len = activeBanners.value.length
  if (len === 0) return
  activeIndex.value = ((index % len) + len) % len
}

function nextSlide() {
  goToSlide(activeIndex.value + 1)
}

function prevSlide() {
  goToSlide(activeIndex.value - 1)
}

function startAutoplay() {
  stopAutoplay()
  if (!import.meta.client || !hasMultiple.value || props.autoplayInterval <= 0) {
    return
  }
  timer = setInterval(() => {
    if (!isPaused.value) {
      nextSlide()
    }
  }, props.autoplayInterval)
}

function stopAutoplay() {
  if (timer !== null) {
    clearInterval(timer)
    timer = null
  }
}

onMounted(() => {
  startAutoplay()
})

onBeforeUnmount(() => {
  stopAutoplay()
})

watch(
  () => [hasMultiple.value, props.autoplayInterval],
  () => {
    if (import.meta.client) {
      startAutoplay()
    }
  }
)
</script>

<template>
  <section
    class="relative w-full overflow-hidden rounded border border-[#E5E5E5] bg-[#111111]"
    aria-label="Öne çıkan kampanyalar"
    @mouseenter="isPaused = true"
    @mouseleave="isPaused = false"
  >
    <!-- Loading State -->
    <div v-if="loading" class="w-full aspect-[5/4] bg-[#EAEAEA] animate-pulse sm:aspect-[16/9] md:aspect-[21/7]">
      <BaseSkeleton width="100%" height="100%" rounded="none" />
    </div>

    <!-- Empty State -->
    <div
      v-else-if="activeBanners.length === 0"
      class="flex w-full aspect-[5/4] flex-col items-center justify-center bg-[#F5F5F5] px-6 text-center sm:aspect-[16/9] md:aspect-[21/6]"
    >
      <BaseIcon name="package" :size="32" class="text-[#888888] mb-2" />
      <p class="text-sm font-semibold text-[#111111]">Şu anda aktif vitrin kampanyası bulunmuyor.</p>
      <NuxtLink to="/campaigns" class="mt-3 text-xs font-bold uppercase text-[#D92027] hover:underline">
        Tüm Kampanyaları Gör
      </NuxtLink>
    </div>

    <!-- Slides -->
    <template v-else>
      <div
        class="flex transition-transform duration-500 ease-out"
        :style="{ transform: `translateX(-${activeIndex * 100}%)` }"
      >
        <div
          v-for="banner in activeBanners"
          :key="banner.id"
          class="relative w-full shrink-0 aspect-[5/4] sm:aspect-[16/9] md:aspect-[21/7]"
          :style="{ backgroundColor: banner.backgroundColor || '#111111' }"
        >
          <picture class="block w-full h-full">
            <source
              v-if="banner.mobileImageUrl"
              media="(max-width: 767px)"
              :srcset="banner.mobileImageUrl"
            />
            <img
              :src="banner.imageUrl"
              alt=""
              aria-hidden="true"
              class="w-full h-full object-cover"
            />
          </picture>

          <!-- Overlay Content -->
          <div class="absolute inset-0 flex items-center bg-gradient-to-r from-black/80 via-black/55 to-black/5">
            <div class="w-full max-w-full translate-y-3 px-8 py-3 text-white sm:max-w-2xl sm:translate-y-0 sm:px-8 sm:py-10 lg:px-14">
              <h2 class="text-base font-black leading-tight tracking-tight sm:text-3xl lg:text-4xl">
                {{ banner.title }}
              </h2>
              <p
                v-if="banner.subtitle"
                class="mt-1.5 line-clamp-2 text-[11px] text-white/90 sm:mt-2 sm:text-sm lg:text-base"
              >
                {{ banner.subtitle }}
              </p>
              <div v-if="banner.ctaLabel" class="mt-2 sm:mt-4">
                <NuxtLink
                  :to="banner.targetUrl"
                  class="inline-flex max-w-full items-center gap-1.5 rounded bg-[#F2C200] px-3 py-2 text-xs font-bold text-[#111111] transition-colors hover:bg-white sm:gap-2 sm:px-4 sm:py-2.5 sm:text-sm"
                >
                  <span class="whitespace-nowrap">{{ banner.ctaLabel }}</span>
                  <BaseIcon name="arrow-right" :size="15" class="shrink-0" />
                </NuxtLink>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Prev / Next Arrows -->
      <template v-if="hasMultiple">
        <button
          type="button"
          class="absolute left-3 top-1/2 hidden h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#E5E5E5] bg-white/90 text-[#111111] transition-colors hover:border-[#FFD400] hover:bg-[#FFD400] sm:flex sm:h-10 sm:w-10"
          aria-label="Önceki slayt"
          @click="prevSlide"
        >
          <BaseIcon name="chevron-left" :size="20" />
        </button>
        <button
          type="button"
          class="absolute right-3 top-1/2 hidden h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#E5E5E5] bg-white/90 text-[#111111] transition-colors hover:border-[#FFD400] hover:bg-[#FFD400] sm:flex sm:h-10 sm:w-10"
          aria-label="Sonraki slayt"
          @click="nextSlide"
        >
          <BaseIcon name="chevron-right" :size="20" />
        </button>

        <!-- Dots -->
        <div
          class="absolute right-3 top-2 flex items-center gap-2 rounded-full bg-black/35 px-3 py-1.5 backdrop-blur-sm sm:bottom-3 sm:left-1/2 sm:right-auto sm:top-auto sm:-translate-x-1/2"
          role="tablist"
          aria-label="Slayt seçimi"
        >
          <button
            v-for="(banner, idx) in activeBanners"
            :key="banner.id"
            type="button"
            role="tab"
            :aria-selected="idx === activeIndex"
            :aria-label="`${idx + 1}. slayt`"
            :class="[
              'h-2 rounded-full transition-all cursor-pointer',
              idx === activeIndex ? 'w-6 bg-[#FFD400]' : 'w-2 bg-white/60 hover:bg-white'
            ]"
            @click="goToSlide(idx)"
          />
        </div>
      </template>
    </template>
  </section>
</template>
