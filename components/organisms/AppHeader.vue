<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { storeToRefs } from 'pinia'
import {
  HEADER_CATEGORY_LINKS,
  TOP_BAR_LEFT_LINKS,
  TOP_BAR_RIGHT_LINKS,
  type NavLinkItem
} from '~/utils/constants'
import { useAuthStore } from '~/stores/auth'
import { useCartStore } from '~/stores/cart'
import { useFavoritesStore } from '~/stores/favorites'
import { useUiStore } from '~/stores/ui'
import { useDebounce } from '~/composables/useDebounce'
import { useProducts } from '~/composables/useProducts'
import type { SearchSuggestionItem } from '~/components/molecules/SearchBar.vue'

const route = useRoute()
const authStore = useAuthStore()
const cartStore = useCartStore()
const favoritesStore = useFavoritesStore()
const uiStore = useUiStore()
const { getSearchSuggestions } = useProducts()

const { isAuthenticated, user } = storeToRefs(authStore)
const { totalItems } = storeToRefs(cartStore)
const { count: favoritesCount } = storeToRefs(favoritesStore)

const headerQuickLinks: NavLinkItem[] = [
  { label: 'FIRSATLAR', to: '/search?discounted=true', highlight: true },
  { label: 'TÜM KAMPANYALAR', to: '/campaigns' },
  { label: 'AKADEMİ', to: '/category/enstruman-egitimi' },
  { label: 'STÜDYO', to: '/category/studiyo-dj' },
  { label: 'PRO', to: '/brand/akoron' }
]

const searchQuery = ref('')
const debouncedQuery = useDebounce(searchQuery, 280)
const suggestions = ref<SearchSuggestionItem[]>([])
const isSearching = ref(false)
let latestRequestId = 0

watch(debouncedQuery, async (raw) => {
  const query = raw.trim()
  if (query.length < 2) {
    suggestions.value = []
    isSearching.value = false
    return
  }

  const reqId = ++latestRequestId
  isSearching.value = true
  try {
    const res = await getSearchSuggestions(query, 5)
    if (reqId !== latestRequestId) return

    if (res.success && res.data) {
      const next: SearchSuggestionItem[] = []

      for (const brand of res.data.brands.slice(0, 2)) {
        next.push({
          id: brand.id,
          label: brand.name,
          sublabel: 'Marka',
          type: 'brand',
          to: `/brand/${brand.slug}`,
          imageUrl: brand.logoUrl
        })
      }

      for (const category of res.data.categories.slice(0, 2)) {
        next.push({
          id: category.id,
          label: category.name,
          sublabel: 'Kategori',
          type: 'category',
          to: `/category/${category.slug}`,
          imageUrl: category.imageUrl
        })
      }

      for (const product of res.data.products.slice(0, 5)) {
        next.push({
          id: product.id,
          label: product.name,
          sublabel: product.brandName,
          type: 'product',
          to: `/product/${product.slug}`,
          imageUrl: product.thumbnailUrl,
          price: product.price
        })
      }

      suggestions.value = next
    } else {
      suggestions.value = []
    }
  } catch {
    if (reqId === latestRequestId) {
      suggestions.value = []
    }
  } finally {
    if (reqId === latestRequestId) {
      isSearching.value = false
    }
  }
})

watch(
  () => route.fullPath,
  () => {
    if (route.path === '/search' && typeof route.query.q === 'string') {
      searchQuery.value = route.query.q
    }
  },
  { immediate: true }
)

const displayUserLabel = computed(() => {
  if (!isAuthenticated.value || !user.value) return 'Hesabım'
  const firstName = user.value.displayName.trim().split(/\s+/)[0]
  return firstName || 'Hesabım'
})

function handleSearch(query: string) {
  const trimmed = query.trim()
  suggestions.value = []
  if (!trimmed) {
    navigateTo('/search')
    return
  }
  navigateTo({ path: '/search', query: { q: trimmed } })
}

function handleSelectSuggestion(item: SearchSuggestionItem) {
  suggestions.value = []
  navigateTo(item.to)
}

function handleAccountClick() {
  if (isAuthenticated.value) {
    navigateTo('/account')
  } else {
    uiStore.openLoginModal()
  }
}

function isCategoryActive(slug: string): boolean {
  return route.path === `/category/${slug}`
}
</script>

<template>
  <header class="w-full sticky top-0 z-40 bg-white border-b border-[#E5E5E5]">
    <!-- Tier 1: Top Utility Bar -->
    <div class="bg-[#111111] text-white">
      <div class="max-w-[1440px] mx-auto px-4 lg:px-6 h-8 flex items-center justify-between text-[11px] font-medium uppercase tracking-wider">
        <div class="flex items-center gap-4">
          <NuxtLink
            v-for="link in TOP_BAR_LEFT_LINKS"
            :key="link.to + link.label"
            :to="link.to"
            class="text-white/85 hover:text-[#FFD400] transition-colors whitespace-nowrap"
          >
            {{ link.label }}
          </NuxtLink>
        </div>
        <div class="flex items-center gap-4">
          <NuxtLink
            v-for="link in TOP_BAR_RIGHT_LINKS"
            :key="link.to + link.label"
            :to="link.to"
            class="text-white/85 hover:text-[#FFD400] transition-colors whitespace-nowrap"
          >
            {{ link.label }}
          </NuxtLink>
        </div>
      </div>
    </div>

    <!-- Tier 2: Main Header Band -->
    <div class="bg-white">
      <div class="max-w-[1440px] mx-auto px-4 lg:px-6 py-3 flex items-center gap-3 lg:gap-6">
        <!-- Mobile Menu Button -->
        <button
          type="button"
          class="lg:hidden inline-flex items-center justify-center w-10 h-10 -ml-1 rounded text-[#111111] hover:bg-[#F5F5F5] transition-colors cursor-pointer shrink-0"
          aria-label="Menüyü aç"
          @click="uiStore.openMobileMenu()"
        >
          <BaseIcon name="menu" :size="22" />
        </button>

        <!-- Original SVG Brand Logo -->
        <NuxtLink
          to="/"
          class="inline-flex items-center gap-2.5 shrink-0 group focus:outline-none"
          aria-label="Akor Müzik Ana Sayfa"
        >
          <svg
            width="40"
            height="40"
            viewBox="0 0 40 40"
            fill="none"
            class="shrink-0"
            aria-hidden="true"
          >
            <rect width="40" height="40" rx="6" fill="#111111" />
            <rect x="3" y="3" width="34" height="34" rx="4" stroke="#FFD400" stroke-width="1.5" stroke-opacity="0.7" />
            <path d="M12 27L19 11H21.5L28.5 27H25.2L23.7 23.2H16.8L15.3 27H12ZM17.8 20.5H22.7L20.25 14.3L17.8 20.5Z" fill="#FFFFFF" />
            <circle cx="29.5" cy="11.5" r="2.8" fill="#FFD400" />
            <rect x="11" y="29.5" width="18" height="2" rx="1" fill="#FFD400" />
          </svg>
          <div class="hidden sm:flex flex-col leading-none">
            <span class="text-lg font-black tracking-tight text-[#111111] group-hover:text-[#D92027] transition-colors">
              AKOR<span class="text-[#D92027]">MÜZİK</span>
            </span>
            <span class="text-[9px] font-bold uppercase tracking-[0.2em] text-[#555555] mt-0.5">
              Enstrüman &amp; Ses
            </span>
          </div>
        </NuxtLink>

        <!-- Center: Quick Links + Search -->
        <div class="hidden lg:flex flex-1 flex-col gap-2 min-w-0 max-w-3xl mx-auto">
          <nav aria-label="Hızlı bağlantılar" class="flex items-center justify-center gap-5">
            <NuxtLink
              v-for="link in headerQuickLinks"
              :key="link.label"
              :to="link.to"
              :class="[
                'text-[11px] font-extrabold uppercase tracking-wider whitespace-nowrap transition-colors',
                link.highlight
                  ? 'text-[#D92027] hover:underline'
                  : 'text-[#111111] hover:text-[#D92027]'
              ]"
            >
              {{ link.label }}
            </NuxtLink>
          </nav>
          <SearchBar
            v-model="searchQuery"
            placeholder="Ürün, marka veya kategori ara..."
            :suggestions="suggestions"
            :loading="isSearching"
            @search="handleSearch"
            @select-suggestion="handleSelectSuggestion"
          />
        </div>

        <!-- Right Action Icons -->
        <div class="ml-auto lg:ml-0 flex items-center gap-1 sm:gap-2 shrink-0">
          <!-- Account -->
          <button
            type="button"
            class="inline-flex flex-col items-center justify-center px-2 py-1.5 rounded text-[#111111] hover:bg-[#F5F5F5] transition-colors cursor-pointer min-w-[44px]"
            :aria-label="isAuthenticated ? 'Hesabıma git' : 'Giriş yap'"
            @click="handleAccountClick"
          >
            <BaseIcon name="user" :size="20" />
            <ClientOnly>
              <span class="hidden sm:block text-[10px] font-bold uppercase tracking-wide mt-0.5 max-w-[68px] truncate">
                {{ displayUserLabel }}
              </span>
              <template #fallback>
                <span class="hidden sm:block text-[10px] font-bold uppercase tracking-wide mt-0.5">
                  Hesabım
                </span>
              </template>
            </ClientOnly>
          </button>

          <!-- Favorites -->
          <NuxtLink
            to="/account/favorites"
            class="relative inline-flex flex-col items-center justify-center px-2 py-1.5 rounded text-[#111111] hover:bg-[#F5F5F5] transition-colors min-w-[44px]"
            aria-label="Favorilerim"
          >
            <div class="relative">
              <BaseIcon name="heart" :size="20" />
              <ClientOnly>
                <span
                  v-if="favoritesCount > 0"
                  class="absolute -top-1.5 -right-2 min-w-[16px] h-4 px-1 rounded-full bg-[#111111] text-white text-[10px] font-bold inline-flex items-center justify-center tabular-nums"
                >
                  {{ favoritesCount > 99 ? '99+' : favoritesCount }}
                </span>
              </ClientOnly>
            </div>
            <span class="hidden sm:block text-[10px] font-bold uppercase tracking-wide mt-0.5">
              Favori
            </span>
          </NuxtLink>

          <!-- Mini Cart Trigger -->
          <button
            type="button"
            class="relative inline-flex flex-col items-center justify-center px-2 py-1.5 rounded text-[#111111] hover:bg-[#F5F5F5] transition-colors cursor-pointer min-w-[44px]"
            aria-label="Sepetim"
            @click="uiStore.toggleMiniCart()"
          >
            <div class="relative">
              <BaseIcon name="cart" :size="20" />
              <ClientOnly>
                <span
                  v-if="totalItems > 0"
                  class="absolute -top-1.5 -right-2 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FFD400] text-[#111111] text-[10px] font-extrabold inline-flex items-center justify-center tabular-nums border border-[#111111]/10"
                >
                  {{ totalItems > 99 ? '99+' : totalItems }}
                </span>
              </ClientOnly>
            </div>
            <span class="hidden sm:block text-[10px] font-bold uppercase tracking-wide mt-0.5">
              Sepetim
            </span>
          </button>
        </div>
      </div>

      <!-- Mobile Search Row -->
      <div class="lg:hidden px-4 pb-3">
        <SearchBar
          v-model="searchQuery"
          placeholder="Ürün, marka veya kategori ara..."
          :suggestions="suggestions"
          :loading="isSearching"
          @search="handleSearch"
          @select-suggestion="handleSelectSuggestion"
        />
      </div>
    </div>

    <!-- Tier 3: Desktop 12-Link Black Category Bar -->
    <nav
      aria-label="Ürün kategorileri"
      class="hidden lg:block bg-[#111111] text-white border-t border-white/10"
    >
      <div class="max-w-[1440px] mx-auto px-4 lg:px-6 flex items-center justify-between gap-1 overflow-x-auto no-scrollbar">
        <NuxtLink
          v-for="cat in HEADER_CATEGORY_LINKS"
          :key="cat.slug"
          :to="cat.to"
          :class="[
            'py-2.5 px-2 text-[11px] font-bold uppercase tracking-wide whitespace-nowrap transition-colors border-b-2',
            isCategoryActive(cat.slug)
              ? 'text-[#FFD400] border-[#FFD400]'
              : 'text-white border-transparent hover:text-[#FFD400]'
          ]"
        >
          {{ cat.name }}
        </NuxtLink>
      </div>
    </nav>
  </header>
</template>
