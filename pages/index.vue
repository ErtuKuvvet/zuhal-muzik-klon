<script setup lang="ts">
import { useProducts } from '~/composables/useProducts'

const api = useProducts()
const { data, pending, error, refresh } = await useAsyncData('home-catalog', async () => {
  const [hero, mid, grid, featured, bestsellers, newArrivals, categories, brands] = await Promise.all([
    api.getBanners('hero'),
    api.getBanners('home-mid'),
    api.getBanners('home-grid'),
    api.getFeaturedProducts('featured', 8),
    api.getFeaturedProducts('bestseller', 8),
    api.getFeaturedProducts('new', 8),
    api.getCategories(),
    api.getBrands()
  ])
  return {
    hero: hero.data,
    promotions: [...mid.data, ...grid.data],
    featured: featured.data,
    bestsellers: bestsellers.data,
    newArrivals: newArrivals.data,
    categories: categories.data,
    brands: brands.data
  }
})

const trustItems = [
  { icon: 'truck' as const, title: 'Özenli ve Güvenli Teslimat', description: 'Enstrümanlarınız özenle paketlenir, güvenle kapınıza ulaşır.' },
  { icon: 'shield' as const, title: 'Güvenilir Alışveriş', description: 'Seçiminizden teslimata kadar yanınızda olan destek ekibi.' },
  { icon: 'check' as const, title: 'Müzik İçin Uzman Destek', description: 'İhtiyacınıza uygun ekipmanı bulmanız için gerçek öneriler.' }
]

useSeoMeta({
  title: 'Akor Müzik — Enstrüman ve Ses Teknolojileri',
  description: 'Müziğinize uygun enstrümanları ve ses ekipmanlarını Akor Müzik’te keşfedin.',
  ogTitle: 'Akor Müzik — Enstrüman ve Ses Teknolojileri',
  ogDescription: 'Müziğinize uygun enstrümanları ve ses ekipmanlarını Akor Müzik’te keşfedin.'
})
</script>

<template>
  <div class="max-w-[1440px] mx-auto px-4 lg:px-6 py-6 space-y-10">
    <div v-if="error" class="p-5 border border-[#D92027]/30 rounded bg-white text-center">
      <p class="text-sm text-[#D92027]">Vitrin içeriği yüklenemedi.</p>
      <BaseButton class="mt-3" size="sm" @click="refresh()">Tekrar Dene</BaseButton>
    </div>
    <template v-else>
      <HeroCarousel :banners="data?.hero ?? []" :loading="pending" />

      <section v-if="(data?.promotions.length ?? 0) > 0" class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <NuxtLink
          v-for="banner in data?.promotions.slice(0, 2)"
          :key="banner.id"
          :to="banner.targetUrl"
          class="relative overflow-hidden rounded border border-[#E5E5E5] bg-[#F5F5F5]"
        >
          <img :src="banner.imageUrl" :alt="banner.title" class="w-full aspect-[2/1] object-cover">
          <span class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-4 pt-12 text-white font-bold">
            {{ banner.title }}
          </span>
        </NuxtLink>
      </section>

      <section class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div v-for="item in trustItems" :key="item.title" class="flex gap-3 p-4 border border-[#E5E5E5] rounded">
          <BaseIcon :name="item.icon" :size="21" class="text-[#D92027] shrink-0" />
          <div>
            <h2 class="text-sm font-bold">{{ item.title }}</h2>
            <p class="mt-1 text-xs text-[#555555]">{{ item.description }}</p>
          </div>
        </div>
      </section>

      <section class="space-y-4">
        <h2 class="text-xl font-black">Öne Çıkanlar</h2>
        <ProductGrid :products="data?.featured ?? []" :columns="4" :loading="pending" @retry="refresh()" />
      </section>
      <section class="space-y-4">
        <h2 class="text-xl font-black">Çok Satanlar</h2>
        <ProductGrid :products="data?.bestsellers ?? []" :columns="4" :loading="pending" @retry="refresh()" />
      </section>
      <section class="space-y-4">
        <h2 class="text-xl font-black">Yeni Gelenler</h2>
        <ProductGrid :products="data?.newArrivals ?? []" :columns="4" :loading="pending" @retry="refresh()" />
      </section>

      <section class="grid grid-cols-1 md:grid-cols-2 gap-5">
        <article class="bg-[#111111] text-white rounded p-6 sm:p-8">
          <p class="text-xs uppercase tracking-widest text-[#FFD400]">Akor Müzik’in Hikayesi</p>
          <h2 class="mt-2 text-2xl font-black">Her notada yeni bir başlangıç</h2>
          <p class="mt-3 text-sm text-white/75">Müziğe ilk adımını atanlardan sahneye hazırlananlara kadar, doğru sesi bulma yolculuğunda müzisyenlere eşlik etmek için yola çıktık.</p>
          <NuxtLink to="/about" class="inline-flex mt-5 text-sm font-bold text-[#FFD400] hover:underline">Hikayemizi keşfet →</NuxtLink>
        </article>
        <article class="bg-[#FFD400] rounded p-6 sm:p-8">
          <p class="text-xs uppercase tracking-widest">Akor Akademi</p>
          <h2 class="mt-2 text-2xl font-black">Öğrenmeye ilk notadan başlayın</h2>
          <p class="mt-3 text-sm">Başlangıç setleri, eğitim materyalleri ve enstrüman seçimi için hazırladığımız kaynakları inceleyin.</p>
          <NuxtLink to="/category/enstruman-egitimi" class="inline-flex mt-5 text-sm font-bold hover:underline">Eğitim ürünlerini gör →</NuxtLink>
        </article>
      </section>

      <section class="space-y-4">
        <div class="flex items-center justify-between gap-3">
          <h2 class="text-xl font-black">Markalar</h2>
          <NuxtLink to="/brands" class="text-xs font-bold text-[#D92027] hover:underline">Tüm markalar</NuxtLink>
        </div>
        <div v-if="pending" class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          <BaseSkeleton v-for="i in 12" :key="i" width="100%" height="76px" />
        </div>
        <div v-else-if="!(data?.brands.length)" class="text-sm text-[#888888]">Henüz marka bilgisi bulunmuyor.</div>
        <div v-else class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          <NuxtLink v-for="brand in data.brands.slice(0, 12)" :key="brand.id" :to="`/brand/${brand.slug}`" class="h-[76px] border border-[#E5E5E5] rounded bg-white flex items-center justify-center p-3 hover:border-[#111111]">
            <img :src="brand.logoUrl" :alt="brand.name" class="max-h-full max-w-full object-contain">
          </NuxtLink>
        </div>
      </section>

      <section class="space-y-4">
        <h2 class="text-xl font-black">Enstrüman ve Ekipman Kategorileri</h2>
        <div v-if="pending" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <BaseSkeleton v-for="i in 6" :key="i" width="100%" height="92px" />
        </div>
        <div v-else-if="!(data?.categories.length)" class="text-sm text-[#888888]">Henüz kategori bilgisi bulunmuyor.</div>
        <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <CategoryCard v-for="category in data.categories.slice(0, 12)" :key="category.id" :title="category.name" :to="`/category/${category.slug}`" :image-url="category.imageUrl" :product-count="category.productCount" />
        </div>
      </section>
    </template>
  </div>
</template>