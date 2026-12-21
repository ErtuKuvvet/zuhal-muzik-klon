<script setup lang="ts">
const error = useError()
const statusCode = computed(() => error.value?.statusCode ?? 500)
const title = computed(() => statusCode.value === 404 ? 'Sayfa bulunamadı' : 'Bir hata oluştu')
const description = computed(() =>
  statusCode.value === 404
    ? 'Aradığınız sayfa mevcut değil veya taşınmış olabilir.'
    : 'İsteğiniz işlenirken beklenmeyen bir sorun oluştu.'
)

function returnHome() {
  clearError({ redirect: '/' })
}
</script>

<template>
  <main class="min-h-screen flex items-center justify-center bg-[#F5F5F5] px-4 py-12">
    <section class="w-full max-w-lg text-center bg-white border border-[#E5E5E5] rounded p-8 sm:p-12">
      <NuxtLink to="/" class="inline-flex items-center gap-2.5" aria-label="Akor Müzik ana sayfa">
        <svg width="42" height="42" viewBox="0 0 40 40" fill="none" aria-hidden="true">
          <rect width="40" height="40" rx="6" fill="#111111" />
          <rect x="3" y="3" width="34" height="34" rx="4" stroke="#FFD400" stroke-width="1.5" />
          <path d="M12 27L19 11H21.5L28.5 27H25.2L23.7 23.2H16.8L15.3 27H12ZM17.8 20.5H22.7L20.25 14.3L17.8 20.5Z" fill="#FFFFFF" />
          <circle cx="29.5" cy="11.5" r="2.8" fill="#FFD400" />
          <rect x="11" y="29.5" width="18" height="2" rx="1" fill="#FFD400" />
        </svg>
        <span class="text-lg font-black">AKOR<span class="text-[#D92027]">MÜZİK</span></span>
      </NuxtLink>
      <p class="mt-8 text-6xl font-black text-[#D92027]">{{ statusCode }}</p>
      <h1 class="mt-3 text-2xl font-black">{{ title }}</h1>
      <p class="mt-2 text-sm text-[#555555]">{{ description }}</p>
      <BaseButton class="mt-6" @click="returnHome">Ana Sayfaya Dön</BaseButton>
    </section>
  </main>
</template>
