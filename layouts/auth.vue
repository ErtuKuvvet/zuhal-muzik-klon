<script setup lang="ts">
</script>

<template>
  <main class="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#F7F7F7] px-4 py-8 text-[#111111]">
    <svg class="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
      <defs>
        <pattern id="auth-music-watermark" width="620" height="180" patternUnits="userSpaceOnUse">
          <text x="0" y="112" fill="none" stroke="#9AA1A8" stroke-width="1.25" font-size="68" font-weight="700" letter-spacing="3">
            PİYANO · GİTAR · STÜDYO
          </text>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#auth-music-watermark)" opacity="0.22" />
    </svg>

    <div class="relative z-10 flex w-full max-w-[440px] flex-col items-center gap-6">
      <NuxtLink to="/" class="inline-flex items-center gap-2.5" aria-label="Akor Müzik ana sayfa">
        <svg width="40" height="40" viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <rect width="40" height="40" rx="6" fill="#111111" />
          <rect x="3" y="3" width="34" height="34" rx="4" stroke="#FFD400" stroke-width="1.5" stroke-opacity="0.7" />
          <path d="M12 27L19 11H21.5L28.5 27H25.2L23.7 23.2H16.8L15.3 27H12ZM17.8 20.5H22.7L20.25 14.3L17.8 20.5Z" fill="#FFFFFF" />
          <circle cx="29.5" cy="11.5" r="2.8" fill="#FFD400" />
          <rect x="11" y="29.5" width="18" height="2" rx="1" fill="#FFD400" />
        </svg>
        <span class="text-xl font-black tracking-tight">
          AKOR<span class="text-[#D92027]">MÜZİK</span>
        </span>
      </NuxtLink>
      <div class="w-full">
        <slot />
      </div>
    </div>

    <ToastContainer />
  </main>
</template>
