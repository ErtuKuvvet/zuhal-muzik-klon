<script setup lang="ts">
useSeoMeta({
  title: 'Hakkımızda',
  description: 'Akor Müzik’in her seviyeden müzisyene ilham veren özgün hikayesini keşfedin.',
  ogTitle: 'Akor Müzik Hakkında',
  ogDescription: 'Akor Müzik’in her seviyeden müzisyene ilham veren özgün hikayesini keşfedin.'
})
</script>

<template>
  <main class="max-w-4xl mx-auto px-4 py-12 space-y-8">
    <Breadcrumb :items="[{ label: 'Hakkımızda' }]" />
    <header class="bg-[#111111] text-white rounded p-8 sm:p-12">
      <p class="text-xs uppercase tracking-[0.2em] text-[#FFD400]">Akor Müzik</p>
      <h1 class="mt-3 text-3xl sm:text-5xl font-black">Her yolculuk bir notayla başlar</h1>
      <p class="mt-5 max-w-2xl text-sm sm:text-base leading-7 text-white/75">Akor Müzik, farklı seslerin ve farklı hikayelerin buluştuğu kurgusal bir müzik ekipmanı topluluğudur.</p>
    </header>
    <section class="space-y-4 text-sm leading-7 text-[#555555]">
      <h2 class="text-2xl font-black text-[#111111]">Müziğe alan açmak için</h2>
      <p>Bir enstrüman seçmek, yalnızca bir ürün seçmek değil; öğrenmeye, üretmeye ve paylaşmaya ayrılan yeni bir alan açmaktır. Akor Müzik’in hikayesi de bu düşünceyle, müzikle ilgilenen herkesin ihtiyacını anlayan sıcak bir buluşma noktası hayaliyle başladı.</p>
      <p>Kataloğumuzda başlangıç seviyesindeki enstrümanlardan ev stüdyosu ekipmanlarına kadar özgün ve örnek ürünler yer alır. Her seçimde anlaşılır bilgi, ulaşılabilir destek ve özenli teslimat deneyimini bir arada sunmayı hedefliyoruz.</p>
    </section>
    <section class="grid sm:grid-cols-3 gap-4">
      <article class="border border-[#E5E5E5] rounded p-5"><h2 class="font-extrabold">Keşfet</h2><p class="mt-2 text-sm text-[#555555]">İhtiyacınıza uygun sesi ve ekipmanı bulun.</p></article>
      <article class="border border-[#E5E5E5] rounded p-5"><h2 class="font-extrabold">Öğren</h2><p class="mt-2 text-sm text-[#555555]">İlk notadan yeni tekniklere kadar ilerleyin.</p></article>
      <article class="border border-[#E5E5E5] rounded p-5"><h2 class="font-extrabold">Paylaş</h2><p class="mt-2 text-sm text-[#555555]">Müziğinizi kendi tarzınızla dünyaya duyurun.</p></article>
    </section>
  </main>
</template>
