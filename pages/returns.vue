<script setup lang="ts">
useSeoMeta({
  title: 'İade ve Değişim Koşulları',
  description: 'Akor Müzik demo mağazası için örnek iade ve değişim bilgileri.',
  ogTitle: 'Akor Müzik İade ve Değişim',
  ogDescription: 'Akor Müzik demo mağazası için örnek iade ve değişim bilgileri.'
})
</script>

<template>
  <main class="max-w-4xl mx-auto px-4 py-10 space-y-6 text-sm leading-7 text-[#555555]">
    <Breadcrumb :items="[{ label: 'İade ve Değişim' }]" />
    <h1 class="text-3xl font-black text-[#111111]">İade ve Değişim Koşulları</h1>
    <p>Bu metin eğitim amaçlı Akor Müzik demo mağazası için hazırlanmış örnek koşulları içerir; gerçek satış veya yasal taahhüt oluşturmaz.</p>
    <section><h2 class="text-lg font-bold text-[#111111]">Başvuru</h2><p>Örnek kullanımda, teslimat sonrası ürün ve sipariş bilgileriyle destek kanalına ulaşılması beklenir. Gerçek mağazalarda süre ve süreç, yürürlükteki mevzuata ve satıcı koşullarına göre ayrıca belirlenir.</p></section>
    <section><h2 class="text-lg font-bold text-[#111111]">Ürün durumu</h2><p>İade talebinde ürünün, aksesuarlarının ve ambalajının korunması sürecin değerlendirilmesine yardımcı olur. Kullanılmış, kişiye özel hazırlanmış veya hijyen kuralları kapsamındaki ürünlerde farklı şartlar uygulanabilir.</p></section>
    <section><h2 class="text-lg font-bold text-[#111111]">İade bedeli</h2><p>Talep onaylandığında ödeme iadesi, kullanılan ödeme yöntemi ve ilgili sağlayıcının işlem sürelerine göre sonuçlanır. Bu demo gerçek ödeme almaz veya iade işlemi yapmaz.</p></section>
    <NuxtLink to="/contact" class="inline-flex font-bold text-[#D92027] hover:underline">İletişim sayfasına git →</NuxtLink>
  </main>
</template>
