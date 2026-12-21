<script setup lang="ts">
useSeoMeta({
  title: 'Gizlilik Politikası',
  description: 'Akor Müzik demo uygulamasındaki gizlilik ve örnek veri kullanımı hakkında bilgi.',
  ogTitle: 'Akor Müzik Gizlilik Politikası',
  ogDescription: 'Akor Müzik demo uygulamasındaki gizlilik ve örnek veri kullanımı hakkında bilgi.'
})
</script>

<template>
  <main class="max-w-4xl mx-auto px-4 py-10 space-y-6 text-sm leading-7 text-[#555555]">
    <Breadcrumb :items="[{ label: 'Gizlilik Politikası' }]" />
    <h1 class="text-3xl font-black text-[#111111]">Gizlilik Politikası</h1>
    <p>Bu sayfa, Akor Müzik’in eğitim amaçlı demo deneyiminde kişisel verilerin nasıl ele alınacağını açıklayan örnek bir bilgilendirmedir. Gerçek bir ticari hizmet veya hukuki danışmanlık yerine geçmez.</p>
    <section><h2 class="text-lg font-bold text-[#111111]">Form ve hesap bilgileri</h2><p>Demo iletişim formu yalnızca tarayıcıda doğrulama gösterir ve gerçek bir destek sistemine gönderim yapmaz. Uygulama içindeki oturum ve profil özellikleri yapılandırılmış Firebase hizmetiyle çalışabilir; hassas bilgi girmeyin.</p></section>
    <section><h2 class="text-lg font-bold text-[#111111]">Çerezler ve yerel depolama</h2><p>Örnek sepet ve favori işlevleri tercihleri tarayıcıda saklayabilir. Tarayıcı ayarlarından yerel depolama verilerini yönetebilirsiniz.</p></section>
    <section><h2 class="text-lg font-bold text-[#111111]">Veri güvenliği ve iletişim</h2><p>Gerçek ödeme verisi veya kimlik belgesi bu demo sayfalarına girilmemelidir. Gizlilik soruları için iletişim sayfasında sunulan örnek kanalları inceleyin.</p></section>
  </main>
</template>
