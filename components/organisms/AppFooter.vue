<script setup lang="ts">
import { ref } from 'vue'
import { FOOTER_COLUMNS } from '~/utils/constants'
import { useToast } from '~/composables/useToast'

const footerSearchQuery = ref('')
const newsletterEmail = ref('')
const toast = useToast()

function handleFooterSearch() {
  const trimmed = footerSearchQuery.value.trim()
  if (!trimmed) {
    navigateTo('/search')
    return
  }
  navigateTo({ path: '/search', query: { q: trimmed } })
}

function handleNewsletterSubmit() {
  const email = newsletterEmail.value.trim()
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    toast.warning('Geçerli bir e-posta girin', 'Kampanya duyuruları için doğru bir e-posta adresi yazmalısınız.')
    return
  }
  toast.success('Bülten kaydınız alındı', `${email} adresi kampanya duyuru listemize eklendi.`)
  newsletterEmail.value = ''
}
</script>

<template>
  <footer class="w-full mt-12 border-t border-[#E5E5E5]">
    <!-- Trust & Value Columns -->
    <section class="bg-white border-b border-[#E5E5E5]">
      <div class="max-w-[1440px] mx-auto px-4 lg:px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div class="flex items-start gap-3.5">
          <div class="w-10 h-10 rounded-full bg-[#F5F5F5] border border-[#E5E5E5] flex items-center justify-center shrink-0 text-[#111111]">
            <BaseIcon name="check" :size="20" />
          </div>
          <div>
            <h3 class="text-sm font-extrabold uppercase tracking-wide text-[#111111]">
              %100 Memnuniyet Sözü
            </h3>
            <p class="mt-1.5 text-xs text-[#555555] leading-relaxed">
              Alışverişinizin her adımında koşulsuz memnuniyetiniz önceliğimizdir. 15 gün içinde kolay iade ve değişim güvencesiyle güvenle sipariş verin.
            </p>
          </div>
        </div>

        <div class="flex items-start gap-3.5">
          <div class="w-10 h-10 rounded-full bg-[#F5F5F5] border border-[#E5E5E5] flex items-center justify-center shrink-0 text-[#111111]">
            <BaseIcon name="shield" :size="20" />
          </div>
          <div>
            <h3 class="text-sm font-extrabold uppercase tracking-wide text-[#111111]">
              Herkes İçin Müzik
            </h3>
            <p class="mt-1.5 text-xs text-[#555555] leading-relaxed">
              İlk enstrümanını seçen başlangıç seviyesi müzisyenlerden sahne ve stüdyo profesyonellerine kadar her bütçeye uygun özenle seçilmiş modeller.
            </p>
          </div>
        </div>

        <div class="flex items-start gap-3.5">
          <div class="w-10 h-10 rounded-full bg-[#F5F5F5] border border-[#E5E5E5] flex items-center justify-center shrink-0 text-[#111111]">
            <BaseIcon name="truck" :size="20" />
          </div>
          <div>
            <h3 class="text-sm font-extrabold uppercase tracking-wide text-[#111111]">
              Seçkin Markalar
            </h3>
            <p class="mt-1.5 text-xs text-[#555555] leading-relaxed">
              Güvenilir enstrüman ve ses teknolojisi üreticilerini sigortalı teslimat, özenli paketleme ve satış sonrası teknik destekle kapınıza ulaştırıyoruz.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- Secondary Search / Newsletter Strip -->
    <section class="bg-[#F5F5F5] border-b border-[#E5E5E5]">
      <div class="max-w-[1440px] mx-auto px-4 lg:px-6 py-10">
        <div class="max-w-2xl mx-auto text-center">
          <h2 class="text-xl sm:text-2xl font-extrabold uppercase tracking-tight text-[#111111]">
            Başka Bir Şey mi Arıyorsunuz?
          </h2>
          <form class="mt-4 flex items-stretch gap-2" @submit.prevent="handleFooterSearch">
            <div class="flex-1 min-w-0">
              <BaseInput
                v-model="footerSearchQuery"
                type="search"
                placeholder="Ürün, ders seti veya marka ara..."
                class="[&_input]:h-11 [&_input]:bg-white"
              />
            </div>
            <BaseButton type="submit" variant="primary" size="md" class="h-11 px-6 shrink-0">
              <BaseIcon name="search" :size="16" />
              <span class="hidden sm:inline">Ara</span>
            </BaseButton>
          </form>
        </div>
      </div>
    </section>

    <!-- Dark Footer Body -->
    <div class="bg-[#111111] text-white">
      <div class="max-w-[1440px] mx-auto px-4 lg:px-6 py-12">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          <!-- Brand & Fictional Contact -->
          <div class="lg:col-span-4 space-y-4">
            <NuxtLink to="/" class="inline-flex items-center gap-2.5">
              <svg width="36" height="36" viewBox="0 0 40 40" fill="none" aria-hidden="true">
                <rect width="40" height="40" rx="6" fill="#FFFFFF" />
                <path d="M12 27L19 11H21.5L28.5 27H25.2L23.7 23.2H16.8L15.3 27H12ZM17.8 20.5H22.7L20.25 14.3L17.8 20.5Z" fill="#111111" />
                <circle cx="29.5" cy="11.5" r="2.8" fill="#FFD400" />
                <rect x="11" y="29.5" width="18" height="2" rx="1" fill="#D92027" />
              </svg>
              <div class="flex flex-col leading-none">
                <span class="text-lg font-black tracking-tight text-white">
                  AKOR<span class="text-[#FFD400]">MÜZİK</span>
                </span>
                <span class="text-[9px] font-bold uppercase tracking-[0.2em] text-white/60 mt-0.5">
                  Enstrüman &amp; Ses
                </span>
              </div>
            </NuxtLink>

            <div class="space-y-2 text-xs text-white/75 leading-relaxed">
              <p class="flex items-start gap-2">
                <BaseIcon name="map-pin" :size="15" class="mt-0.5 text-[#FFD400]" />
                <span>Müzisyenler Cad. No: 48 Beyoğlu / İstanbul (Örnek Adres)</span>
              </p>
              <p class="flex items-center gap-2">
                <BaseIcon name="phone" :size="15" class="text-[#FFD400]" />
                <span>0212 000 00 00</span>
              </p>
              <p class="flex items-center gap-2">
                <BaseIcon name="mail" :size="15" class="text-[#FFD400]" />
                <span>destek@akormuzik.example</span>
              </p>
            </div>
          </div>

          <!-- Footer Navigation Columns -->
          <div class="lg:col-span-5 grid grid-cols-2 sm:grid-cols-3 gap-6">
            <div v-for="col in FOOTER_COLUMNS" :key="col.title">
              <h3 class="text-xs font-extrabold uppercase tracking-wider text-[#FFD400] mb-3">
                {{ col.title }}
              </h3>
              <ul class="space-y-2">
                <li v-for="link in col.links" :key="link.to + link.label">
                  <NuxtLink
                    :to="link.to"
                    class="text-xs text-white/75 hover:text-white hover:underline transition-colors"
                  >
                    {{ link.label }}
                  </NuxtLink>
                </li>
              </ul>
            </div>
          </div>

          <!-- Newsletter Form -->
          <div class="lg:col-span-3 space-y-3">
            <h3 class="text-xs font-extrabold uppercase tracking-wider text-[#FFD400]">
              Kampanya Bülteni
            </h3>
            <p class="text-xs text-white/75 leading-relaxed">
              Yeni enstrümanlar, sezon indirimleri ve atölye duyurularından ilk siz haberdar olun.
            </p>
            <form class="flex flex-col gap-2" @submit.prevent="handleNewsletterSubmit">
              <BaseInput
                v-model="newsletterEmail"
                type="email"
                placeholder="ornek@eposta.com"
                class="[&_input]:bg-white/10 [&_input]:border-white/20 [&_input]:text-white [&_input]:placeholder:text-white/50 [&_input]:focus:border-[#FFD400]"
              />
              <BaseButton type="submit" variant="accent" size="sm" full-width>
                Abone Ol
              </BaseButton>
            </form>
          </div>
        </div>

        <!-- Bottom Copyright Bar -->
        <div class="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-white/60">
          <p>© {{ new Date().getFullYear() }} Akor Müzik. Tüm hakları saklıdır. (Eğitim amaçlı demo proje)</p>
          <div class="flex items-center gap-4">
            <NuxtLink to="/terms" class="hover:text-white transition-colors">Kullanım Koşulları</NuxtLink>
            <NuxtLink to="/privacy" class="hover:text-white transition-colors">Gizlilik Politikası</NuxtLink>
            <NuxtLink to="/returns" class="hover:text-white transition-colors">İade Koşulları</NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </footer>
</template>
