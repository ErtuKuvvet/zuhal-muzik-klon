<script setup lang="ts">
// Veri çekmez; hesap sayfaları için sol/üst sidebar ve ana içerik yerleşimi sağlar.
</script>

<template>
  <div class="min-h-screen flex flex-col bg-[#F5F5F5] text-[#111111]">
    <AppHeader />

    <!-- Account Page Heading Strip -->
    <div class="bg-white border-b border-[#E5E5E5]">
      <div class="max-w-[1440px] mx-auto px-4 lg:px-6 py-5 flex items-center justify-between gap-4">
        <div>
          <p class="text-[11px] font-bold uppercase tracking-wider text-[#888888]">
            Kullanıcı Paneli
          </p>
          <h1 class="text-xl sm:text-2xl font-black tracking-tight text-[#111111] mt-0.5">
            Hesabım
          </h1>
        </div>
        <NuxtLink
          to="/"
          class="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#111111] hover:text-[#D92027] transition-colors"
        >
          <BaseIcon name="chevron-left" :size="15" />
          <span>Alışverişe Devam Et</span>
        </NuxtLink>
      </div>
    </div>

    <!-- Account Responsive Grid -->
    <main class="flex-1 w-full max-w-[1440px] mx-auto px-4 lg:px-6 py-6 lg:py-8">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div class="lg:col-span-3">
          <AccountSidebar />
        </div>
        <section class="lg:col-span-9 min-w-0">
          <slot />
        </section>
      </div>
    </main>

    <AppFooter />

    <!-- Global Overlays & Notifications -->
    <MiniCartDrawer />
    <MobileMenuDrawer />
    <LoginModal />
    <AddressModal />
    <QuickViewModal />
    <ToastContainer />
  </div>
</template>
