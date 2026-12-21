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
    <div v-if="loading" class="w-full aspect-[16/9] md:aspect-[21/7] bg-[#EAEAEA] animate-pulse">
      <BaseSkeleton width="100%" height="100%" rounded="none" />
    </div>

    <!-- Empty State -->
    <div
      v-else-if="activeBanners.length === 0"
      class="w-full aspect-[16/8] md:aspect-[21/6] flex flex-col items-center justify-center bg-[#F5F5F5] text-center px-6"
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
          class="relative w-full shrink-0 aspect-[16/9] md:aspect-[21/7]"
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
              :alt="banner.title"
              class="w-full h-full object-cover"
            />
          </picture>

          <!-- Overlay Content -->
          <div class="absolute inset-0 bg-gradient-to-r from-black/70 via-black/35 to-transparent flex items-end md:items-center">
            <div class="p-5 sm:p-8 lg:p-12 max-w-xl text-white">
              <h2 class="text-xl sm:text-3xl lg:text-4xl font-black tracking-tight leading-tight">
                {{ banner.title }}
              </h2>
              <p
                v-if="banner.subtitle"
                class="mt-2 text-xs sm:text-sm lg:text-base text-white/90 line-clamp-2"
              >
                {{ banner.subtitle }}
              </p>
              <div v-if="banner.ctaLabel" class="mt-4">
                <NuxtLink :to="banner.targetUrl">
                  <BaseButton variant="accent" size="sm" class="sm:!px-5 sm:!py-2.5 sm:!text-sm">
                    <span>{{ banner.ctaLabel }}</span>
                    <BaseIcon name="arrow-right" :size="15" />
                  </BaseButton>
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
          class="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/90 text-[#111111] border border-[#E5E5E5] flex items-center justify-center hover:bg-[#FFD400] hover:border-[#FFD400] transition-colors cursor-pointer"
          aria-label="Önceki slayt"
          @click="prevSlide"
        >
          <BaseIcon name="chevron-left" :size="20" />
        </button>
        <button
          type="button"
          class="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/90 text-[#111111] border border-[#E5E5E5] flex items-center justify-center hover:bg-[#FFD400] hover:border-[#FFD400] transition-colors cursor-pointer"
          aria-label="Sonraki slayt"
          @click="nextSlide"
        >
          <BaseIcon name="chevron-right" :size="20" />
        </button>

        <!-- Dots -->
        <div
          class="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-black/35 backdrop-blur-sm px-3 py-1.5 rounded-full"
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
