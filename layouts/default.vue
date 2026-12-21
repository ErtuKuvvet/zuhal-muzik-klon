<script setup lang="ts">
// Veri çekmez; yalnızca genel site yerleşimi ve global overlay bileşenlerini barındırır.
</script>

<template>
  <div class="min-h-screen flex flex-col bg-white text-[#111111]">
    <AppHeader />

    <main class="flex-1 w-full">
      <slot />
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
