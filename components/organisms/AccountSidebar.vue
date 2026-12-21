<script setup lang="ts">
import { useAuth } from '~/composables/useAuth'
import { useToast } from '~/composables/useToast'
import type { IconName } from '~/components/atoms/BaseIcon.vue'

interface AccountNavLink {
  label: string
  to: string
  icon: IconName
}

const route = useRoute()
const { user, logout } = useAuth()
const toast = useToast()

const navLinks: AccountNavLink[] = [
  { label: 'Profilim', to: '/account', icon: 'user' },
  { label: 'Siparişlerim', to: '/account/orders', icon: 'package' },
  { label: 'Adreslerim', to: '/account/addresses', icon: 'map-pin' },
  { label: 'Favorilerim', to: '/account/favorites', icon: 'heart' },
  { label: 'Yorumlarım', to: '/account/reviews', icon: 'star' }
]

function isActive(path: string): boolean {
  if (path === '/account') {
    return route.path === '/account'
  }
  return route.path.startsWith(path)
}

async function handleLogout() {
  await logout()
  toast.info('Çıkış yapıldı', 'Tekrar görüşmek üzere!')
  navigateTo('/')
}
</script>

<template>
  <aside class="bg-white border border-[#E5E5E5] rounded overflow-hidden">
    <!-- User Summary -->
    <div class="p-5 bg-[#F5F5F5] border-b border-[#E5E5E5] flex items-center gap-3.5">
      <ClientOnly>
        <BaseAvatar
          :name="user?.displayName || 'Müziksever'"
          size="lg"
          variant="dark"
        />
        <div class="min-w-0">
          <p class="text-sm font-extrabold text-[#111111] truncate">
            {{ user?.displayName || 'Hesabım' }}
          </p>
          <p class="text-xs text-[#555555] truncate mt-0.5">
            {{ user?.email || '' }}
          </p>
        </div>
        <template #fallback>
          <BaseAvatar name="?" size="lg" variant="light" />
          <div class="min-w-0 flex-1 space-y-1.5">
            <BaseSkeleton width="70%" height="14px" />
            <BaseSkeleton width="90%" height="12px" />
          </div>
        </template>
      </ClientOnly>
    </div>

    <!-- Navigation Links -->
    <nav aria-label="Hesap menüsü" class="p-2 flex lg:flex-col gap-1 overflow-x-auto no-scrollbar">
      <NuxtLink
        v-for="item in navLinks"
        :key="item.to"
        :to="item.to"
        :class="[
          'flex items-center gap-2.5 px-3.5 py-2.5 rounded text-sm font-semibold whitespace-nowrap transition-colors',
          isActive(item.to)
            ? 'bg-[#111111] text-white'
            : 'text-[#111111] hover:bg-[#F5F5F5]'
        ]"
      >
        <BaseIcon :name="item.icon" :size="17" />
        <span>{{ item.label }}</span>
      </NuxtLink>

      <BaseDivider class="hidden lg:block my-2" />

      <button
        type="button"
        class="flex items-center gap-2.5 px-3.5 py-2.5 rounded text-sm font-semibold text-[#D92027] hover:bg-[#D92027]/10 whitespace-nowrap transition-colors cursor-pointer lg:w-full text-left"
        @click="handleLogout"
      >
        <BaseIcon name="logout" :size="17" />
        <span>Çıkış Yap</span>
      </button>
    </nav>
  </aside>
</template>
