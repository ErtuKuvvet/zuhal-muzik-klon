<script setup lang="ts">
import { computed } from 'vue'

interface CheckoutStep {
  number: number
  label: string
}

const route = useRoute()

const steps: CheckoutStep[] = [
  { number: 1, label: 'Sepet' },
  { number: 2, label: 'Teslimat & Ödeme' },
  { number: 3, label: 'Sipariş Onayı' }
]

const currentStep = computed(() => {
  if (route.path.startsWith('/order-success')) return 3
  if (route.path.startsWith('/checkout')) return 2
  return 1
})
</script>

<template>
  <div class="min-h-screen flex flex-col bg-[#F5F5F5] text-[#111111]">
    <!-- Checkout Header -->
    <header class="w-full bg-white border-b border-[#E5E5E5]">
      <div class="max-w-[1280px] mx-auto px-4 lg:px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div class="flex items-center justify-between gap-4">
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

          <span class="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
            <BaseIcon name="shield" :size="14" />
            <span>Güvenli Alışveriş</span>
          </span>
        </div>

        <!-- Dynamic 1-2-3 Step Indicator -->
        <ol class="flex items-center gap-2 sm:gap-4" aria-label="Sipariş adımları">
          <li
            v-for="(step, idx) in steps"
            :key="step.number"
            class="flex items-center gap-2"
          >
            <div class="flex items-center gap-2">
              <span
                :class="[
                  'w-7 h-7 rounded-full inline-flex items-center justify-center text-xs font-extrabold transition-colors shrink-0',
                  currentStep > step.number
                    ? 'bg-emerald-600 text-white'
                    : currentStep === step.number
                      ? 'bg-[#111111] text-[#FFD400]'
                      : 'bg-[#E5E5E5] text-[#888888]'
                ]"
              >
                <BaseIcon v-if="currentStep > step.number" name="check" :size="14" />
                <span v-else>{{ step.number }}</span>
              </span>
              <span
                :class="[
                  'text-xs font-bold whitespace-nowrap hidden sm:inline',
                  currentStep >= step.number ? 'text-[#111111]' : 'text-[#888888]'
                ]"
              >
                {{ step.label }}
              </span>
            </div>
            <span
              v-if="idx < steps.length - 1"
              :class="[
                'w-6 sm:w-10 h-0.5 rounded-full',
                currentStep > step.number ? 'bg-emerald-600' : 'bg-[#E5E5E5]'
              ]"
              aria-hidden="true"
            />
          </li>
        </ol>
      </div>
    </header>

    <!-- Main Checkout Slot -->
    <main class="flex-1 w-full max-w-[1280px] mx-auto px-4 lg:px-6 py-8">
      <slot />
    </main>

    <!-- Minimal Checkout Footer -->
    <footer class="w-full bg-white border-t border-[#E5E5E5] py-4 px-4">
      <div class="max-w-[1280px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#888888]">
        <p>© {{ new Date().getFullYear() }} Akor Müzik · 256-bit SSL korumalı demo ödeme deneyimi</p>
        <div class="flex items-center gap-4">
          <NuxtLink to="/returns" class="hover:text-[#111111]">İade Koşulları</NuxtLink>
          <NuxtLink to="/privacy" class="hover:text-[#111111]">Gizlilik</NuxtLink>
          <NuxtLink to="/contact" class="hover:text-[#111111]">Destek</NuxtLink>
        </div>
      </div>
    </footer>

    <!-- Overlays -->
    <MiniCartDrawer />
    <AddressModal />
    <ToastContainer />
  </div>
</template>
