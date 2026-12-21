<script setup lang="ts">
import { storeToRefs } from 'pinia'
import {
  HEADER_CATEGORY_LINKS,
  TOP_BAR_LEFT_LINKS,
  TOP_BAR_RIGHT_LINKS,
  type NavLinkItem
} from '~/utils/constants'
import { useUiStore } from '~/stores/ui'
import { useAuth } from '~/composables/useAuth'
import { useToast } from '~/composables/useToast'

const uiStore = useUiStore()
const { isMobileMenuOpen } = storeToRefs(uiStore)
const { isAuthenticated, user, logout } = useAuth()
const toast = useToast()

const quickLinks: NavLinkItem[] = [
  { label: 'FIRSATLAR', to: '/search?discounted=true', highlight: true },
  { label: 'TÜM KAMPANYALAR', to: '/campaigns' },
  { label: 'AKADEMİ', to: '/category/enstruman-egitimi' },
  { label: 'STÜDYO', to: '/category/studiyo-dj' },
  { label: 'PRO', to: '/brand/akoron' }
]

function closeAndNavigate(to: string) {
  uiStore.closeMobileMenu()
  navigateTo(to)
}

function handleLoginClick() {
  uiStore.closeMobileMenu()
  uiStore.openLoginModal()
}

async function handleLogout() {
  await logout()
  uiStore.closeMobileMenu()
  toast.info('Çıkış yapıldı')
  navigateTo('/')
}
</script>

<template>
  <ClientOnly>
    <Teleport to="body">
      <div
        v-if="isMobileMenuOpen"
        class="fixed inset-0 z-50 lg:hidden flex"
        role="dialog"
        aria-modal="true"
        aria-label="Mobil Menü"
      >
        <!-- Backdrop -->
        <div
          class="fixed inset-0 bg-black/50 transition-opacity"
          @click="uiStore.closeMobileMenu()"
        />

        <!-- Drawer Panel -->
        <aside class="relative w-full max-w-xs bg-white h-full flex flex-col shadow-2xl overflow-hidden">
          <!-- Top Bar -->
          <div class="flex items-center justify-between px-4 py-3.5 bg-[#111111] text-white">
            <span class="text-sm font-black tracking-tight">
              AKOR<span class="text-[#FFD400]">MÜZİK</span>
            </span>
            <button
              type="button"
              class="p-1.5 rounded text-white hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Menüyü kapat"
              @click="uiStore.closeMobileMenu()"
            >
              <BaseIcon name="close" :size="20" />
            </button>
          </div>

          <!-- Account Section -->
          <div class="p-4 bg-[#F5F5F5] border-b border-[#E5E5E5]">
            <div v-if="isAuthenticated && user" class="space-y-3">
              <div class="flex items-center gap-3">
                <BaseAvatar :name="user.displayName" size="md" variant="dark" />
                <div class="min-w-0">
                  <p class="text-sm font-bold text-[#111111] truncate">{{ user.displayName }}</p>
                  <p class="text-xs text-[#555555] truncate">{{ user.email }}</p>
                </div>
              </div>
              <div class="grid grid-cols-2 gap-2">
                <BaseButton variant="primary" size="sm" @click="closeAndNavigate('/account')">
                  Hesabım
                </BaseButton>
                <BaseButton variant="outline" size="sm" @click="handleLogout">
                  Çıkış Yap
                </BaseButton>
              </div>
            </div>
            <div v-else class="grid grid-cols-2 gap-2">
              <BaseButton variant="primary" size="sm" @click="handleLoginClick">
                Giriş Yap
              </BaseButton>
              <BaseButton variant="outline" size="sm" @click="closeAndNavigate('/register')">
                Kayıt Ol
              </BaseButton>
            </div>
          </div>

          <!-- Scrollable Menu Content -->
          <div class="flex-1 overflow-y-auto divide-y divide-[#E5E5E5]">
            <!-- Quick Links -->
            <div class="p-3">
              <p class="px-2 pb-2 text-[10px] font-extrabold uppercase tracking-wider text-[#888888]">
                Hızlı Erişim
              </p>
              <div class="flex flex-col">
                <button
                  v-for="link in quickLinks"
                  :key="link.label"
                  type="button"
                  :class="[
                    'w-full flex items-center justify-between px-2 py-2.5 text-xs font-extrabold uppercase tracking-wide rounded hover:bg-[#F5F5F5] transition-colors cursor-pointer text-left',
                    link.highlight ? 'text-[#D92027]' : 'text-[#111111]'
                  ]"
                  @click="closeAndNavigate(link.to)"
                >
                  <span>{{ link.label }}</span>
                  <BaseIcon name="chevron-right" :size="15" class="text-[#888888]" />
                </button>
              </div>
            </div>

            <!-- 12 Categories -->
            <div class="p-3">
              <p class="px-2 pb-2 text-[10px] font-extrabold uppercase tracking-wider text-[#888888]">
                Kategoriler
              </p>
              <div class="flex flex-col">
                <button
                  v-for="cat in HEADER_CATEGORY_LINKS"
                  :key="cat.slug"
                  type="button"
                  class="w-full flex items-center justify-between px-2 py-2.5 text-sm font-medium text-[#111111] rounded hover:bg-[#F5F5F5] transition-colors cursor-pointer text-left"
                  @click="closeAndNavigate(cat.to)"
                >
                  <span>{{ cat.name }}</span>
                  <BaseIcon name="chevron-right" :size="15" class="text-[#888888]" />
                </button>
              </div>
            </div>

            <!-- Utility Links -->
            <div class="p-3 bg-[#F5F5F5]/60">
              <div class="flex flex-col">
                <button
                  v-for="link in [...TOP_BAR_LEFT_LINKS, ...TOP_BAR_RIGHT_LINKS]"
                  :key="link.to + link.label"
                  type="button"
                  class="w-full flex items-center justify-between px-2 py-2 text-xs font-medium text-[#555555] rounded hover:bg-[#F5F5F5] hover:text-[#111111] transition-colors cursor-pointer text-left"
                  @click="closeAndNavigate(link.to)"
                >
                  <span>{{ link.label }}</span>
                </button>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </Teleport>
  </ClientOnly>
</template>
