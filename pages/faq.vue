<script setup lang="ts">
import { ref } from 'vue'

const openIndex = ref<number | null>(0)
const questions = [
  { question: 'Siparişim ne zaman kargoya verilir?', answer: 'Stokta bulunan ürünler örnek mağaza işleyişinde 1-2 iş günü içinde hazırlanır. Tahmini teslimat bilgisi ürün ve adres seçimine göre değişebilir.' },
  { question: 'Ürünleri mağazada deneyebilir miyim?', answer: 'Mağazalar sayfamızda listelenen kurgusal deneyim noktalarını inceleyebilir, ziyaret öncesinde ilgili mağazayla iletişim kurabilirsiniz.' },
  { question: 'İade süreci nasıl işler?', answer: 'Ürününüzü teslim aldıktan sonra iade koşullarını kontrol edin ve destek ekibimize sipariş bilgilerinizle ulaşın. Ürün ve ambalaj durumu değerlendirilerek süreç hakkında bilgi verilir.' },
  { question: 'Ürün seçimi için destek alabilir miyim?', answer: 'İletişim sayfasındaki form üzerinden kullanım amacınızı ve bütçe aralığınızı iletebilirsiniz; örnek destek ekibimiz size dönüş akışını paylaşır.' },
  { question: 'Ödeme bilgilerim güvende mi?', answer: 'Bu proje eğitim amaçlı bir örnektir ve gerçek ödeme işlemi gerçekleştirmez. Gerçek ödeme veya hassas kart verisi girmeyin.' },
  { question: 'Ürün yorumlarını kimler yazabilir?', answer: 'Yorum alanı, örnek uygulamada hesabına giriş yapmış kullanıcılar için açıktır.' }
]

useSeoMeta({
  title: 'Sıkça Sorulan Sorular',
  description: 'Sipariş, teslimat, iade ve ürün seçimiyle ilgili Akor Müzik yardım yanıtları.',
  ogTitle: 'Akor Müzik Yardım ve SSS',
  ogDescription: 'Sipariş, teslimat, iade ve ürün seçimiyle ilgili Akor Müzik yardım yanıtları.'
})
</script>

<template>
  <main class="max-w-4xl mx-auto px-4 py-10 space-y-6">
    <Breadcrumb :items="[{ label: 'SSS / Yardım' }]" />
    <header><h1 class="text-3xl font-black">Sıkça Sorulan Sorular</h1><p class="mt-2 text-sm text-[#555555]">Alışveriş ve ürünler hakkında kısa yanıtlar.</p></header>
    <div class="divide-y divide-[#E5E5E5] border-y border-[#E5E5E5]">
      <section v-for="(item, index) in questions" :key="item.question" class="py-4">
        <button type="button" class="w-full flex items-center justify-between gap-4 text-left font-bold" :aria-expanded="openIndex === index" @click="openIndex = openIndex === index ? null : index">
          <span>{{ item.question }}</span><BaseIcon :name="openIndex === index ? 'chevron-up' : 'chevron-down'" :size="18" />
        </button>
        <p v-if="openIndex === index" class="mt-3 max-w-3xl text-sm leading-6 text-[#555555]">{{ item.answer }}</p>
      </section>
    </div>
  </main>
</template>
