<script setup lang="ts">
useSeoMeta({
  title: 'Kullanım Koşulları',
  description: 'Akor Müzik eğitim amaçlı demo uygulamasının kullanım koşulları.',
  ogTitle: 'Akor Müzik Kullanım Koşulları',
  ogDescription: 'Akor Müzik eğitim amaçlı demo uygulamasının kullanım koşulları.'
})
</script>

<template>
  <main class="max-w-4xl mx-auto px-4 py-10 space-y-6 text-sm leading-7 text-[#555555]">
    <Breadcrumb :items="[{ label: 'Kullanım Koşulları' }]" />
    <h1 class="text-3xl font-black text-[#111111]">Kullanım Koşulları</h1>
    <p>Akor Müzik bu projede örnek katalog ve alışveriş arayüzü olarak sunulur. Sayfadaki ürün, marka, mağaza, iletişim ve kampanya içerikleri kurgusaldır.</p>
    <section><h2 class="text-lg font-bold text-[#111111]">Demo kapsamı</h2><p>Uygulama gerçek ürün satışı, ödeme alma, sipariş gönderme veya destek talebi oluşturma hizmeti sunmaz. Formlar ve etkileşimler arayüz davranışını göstermek amacıyla hazırlanmıştır.</p></section>
    <section><h2 class="text-lg font-bold text-[#111111]">İçerik ve doğruluk</h2><p>Ürün özellikleri, stok ve fiyat bilgileri örnek veridir; gerçek ticari kararlar için kullanılamaz. İçerik ve işlevler önceden bildirim yapılmaksızın değiştirilebilir.</p></section>
    <section><h2 class="text-lg font-bold text-[#111111]">Sorumlu kullanım</h2><p>Siteyi yürürlükteki mevzuata uygun ve başkalarının haklarına saygılı biçimde kullanmanız beklenir. Bu koşullar gerçek bir hizmete ait sözleşme veya hukuki tavsiye değildir.</p></section>
  </main>
</template>
