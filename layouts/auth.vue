<script setup lang="ts">
// Veri çekmez; giriş, kayıt ve şifre sıfırlama sayfaları için sade yerleşim sağlar.
</script>

<template>
  <div class="min-h-screen flex flex-col bg-[#F5F5F5] text-[#111111]">
    <!-- Minimal Header -->
    <header class="w-full bg-white border-b border-[#E5E5E5]">
      <div class="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <NuxtLink to="/" class="inline-flex items-center gap-2.5" aria-label="Akor Müzik Ana Sayfa">
          <svg width="34" height="34" viewBox="0 0 40 40" fill="none" aria-hidden="true">
            <rect width="40" height="40" rx="6" fill="#111111" />
            <rect x="3" y="3" width="34" height="34" rx="4" stroke="#FFD400" stroke-width="1.5" stroke-opacity="0.7" />
            <path d="M12 27L19 11H21.5L28.5 27H25.2L23.7 23.2H16.8L15.3 27H12ZM17.8 20.5H22.7L20.25 14.3L17.8 20.5Z" fill="#FFFFFF" />
            <circle cx="29.5" cy="11.5" r="2.8" fill="#FFD400" />
            <rect x="11" y="29.5" width="18" height="2" rx="1" fill="#FFD400" />
          </svg>
          <span class="text-base font-black tracking-tight text-[#111111]">
            AKOR<span class="text-[#D92027]">MÜZİK</span>
          </span>
        </NuxtLink>

        <NuxtLink
          to="/"
          class="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#111111] hover:text-[#D92027] transition-colors"
        >
          <BaseIcon name="chevron-left" :size="15" />
          <span>Mağazaya Dön</span>
        </NuxtLink>
      </div>
    </header>

    <!-- Centered Content Area -->
    <main class="flex-1 flex items-center justify-center px-4 py-10">
      <div class="w-full max-w-md">
        <slot />
      </div>
    </main>

    <!-- Minimal Footer -->
    <footer class="w-full bg-white border-t border-[#E5E5E5] py-4 px-4 text-center text-[11px] text-[#888888]">
      © {{ new Date().getFullYear() }} Akor Müzik. Tüm hakları saklıdır. (Eğitim amaçlı demo proje)
    </footer>

    <ToastContainer />
  </div>
</template>
