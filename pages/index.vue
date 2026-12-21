<script setup lang="ts">
import { computed } from 'vue'
import { useProducts } from '~/composables/useProducts'
import type { Product } from '~/types'

interface ProductPreference {
  categorySlug: string
  nameIncludes: string[]
}

function selectShowcaseProducts(
  products: Product[],
  preferences: ProductPreference[],
  selectedIds: Set<string>
): Product[] {
  return preferences.flatMap((preference) => {
    const categoryProducts = products.filter(
      (product) => product.categorySlug === preference.categorySlug
    )
    const keywords = preference.nameIncludes.map((keyword) =>
      keyword.toLocaleLowerCase('tr-TR')
    )
    const preferred = categoryProducts.find((product) =>
      keywords.some((keyword) => product.name.toLocaleLowerCase('tr-TR').includes(keyword))
    )
    const product = (preferred && !selectedIds.has(preferred.id) ? preferred : undefined)
      ?? categoryProducts.find((item) => !selectedIds.has(item.id))

    if (!product) return []
    selectedIds.add(product.id)
    return [product]
  })
}

const api = useProducts()
const { data, pending, error, refresh } = await useAsyncData('home-catalog', async () => {
  const [hero, mid, grid, catalog, categories, brands] = await Promise.all([
    api.getBanners('hero'),
    api.getBanners('home-mid'),
    api.getBanners('home-grid'),
    api.getProducts({ limit: 100 }),
    api.getCategories(),
    api.getBrands()
  ])
  const selectedIds = new Set<string>()
  const products = catalog.data

  return {
    hero: hero.data,
    promotions: [...mid.data, ...grid.data],
    featured: selectShowcaseProducts(products, [
      { categorySlug: 'gitarlar', nameIncludes: ['akustik gitar'] },
      { categorySlug: 'piyanolar', nameIncludes: ['dijital piyano'] },
      { categorySlug: 'davul-perkusyon', nameIncludes: ['akustik davul'] },
      { categorySlug: 'studiyo-dj', nameIncludes: ['kondansatör mikrofon'] }
    ], selectedIds),
    bestsellers: selectShowcaseProducts(products, [
      { categorySlug: 'amfiler', nameIncludes: ['amfi'] },
      { categorySlug: 'nefesliler', nameIncludes: ['saksafon'] },
      { categorySlug: 'yaylilar', nameIncludes: ['keman'] },
      { categorySlug: 'studiyo-dj', nameIncludes: ['dj kontrolcü'] }
    ], selectedIds),
    newArrivals: selectShowcaseProducts(products, [
      { categorySlug: 'davul-perkusyon', nameIncludes: ['elektronik davul'] },
      { categorySlug: 'ses-isik-goruntu', nameIncludes: ['stüdyo kulaklığı'] },
      { categorySlug: 'klavyeler', nameIncludes: ['synthesizer'] },
      { categorySlug: 'ses-isik-goruntu', nameIncludes: ['mikser'] }
    ], selectedIds),
    categories: categories.data,
    brands: brands.data
  }
})

const trustItems = [
  { icon: 'truck' as const, title: 'Aynı Gün Kargo', description: 'Siparişiniz özenle hazırlanır ve hızla yola çıkar.' },
  { icon: 'shield' as const, title: 'Güvenli Ödeme', description: 'Alışveriş boyunca güvenli ve korumalı ödeme deneyimi.' },
  { icon: 'check' as const, title: 'Uzman Destek', description: 'Enstrüman seçiminizde deneyimli ekibimiz yanınızda.' }
]

const productSections = computed(() => [
  { key: 'featured', title: 'Öne Çıkanlar', icon: 'star' as const, products: data.value?.featured ?? [] },
  { key: 'bestsellers', title: 'Çok Satanlar', icon: 'package' as const, products: data.value?.bestsellers ?? [] },
  { key: 'newArrivals', title: 'Yeni Gelenler', icon: 'check' as const, products: data.value?.newArrivals ?? [] }
])

const bottomShowcase = [
  { title: 'Atölye', description: 'Müzik yolculuğunuz için ilham ve rehberlik.', to: '/about', icon: 'star' as const },
  { title: 'Stüdyo', description: 'Üretiminizi destekleyecek ekipmanları keşfedin.', to: '/campaigns', icon: 'package' as const },
  { title: 'Mağazalar', description: 'Size en yakın mağazamızı ve hizmetlerimizi bulun.', to: '/stores', icon: 'map-pin' as const }
]

useSeoMeta({
  title: 'Akor Müzik — Enstrüman ve Ses Teknolojileri',
  description: 'Müziğinize uygun enstrümanları ve ses ekipmanlarını Akor Müzik’te keşfedin.',
  ogTitle: 'Akor Müzik — Enstrüman ve Ses Teknolojileri',
  ogDescription: 'Müziğinize uygun enstrümanları ve ses ekipmanlarını Akor Müzik’te keşfedin.'
})
</script>

<template>
  <div class="mx-auto max-w-[1440px] space-y-12 px-4 py-6 lg:px-6">
    <div v-if="error" class="rounded border border-[#D92027]/30 bg-white p-5 text-center">
      <p class="text-sm text-[#D92027]">Vitrin içeriği yüklenemedi.</p>
      <BaseButton class="mt-3" size="sm" @click="refresh()">Tekrar Dene</BaseButton>
    </div>
    <template v-else>
      <section class="grid grid-cols-1 gap-4 lg:grid-cols-12" aria-label="Öne çıkan kampanyalar">
        <div class="lg:col-span-8">
          <HeroCarousel :banners="data?.hero ?? []" :loading="pending" />
        </div>
        <div v-if="(data?.promotions.length ?? 0) > 0" class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1 lg:grid-rows-2">
          <NuxtLink
            v-for="banner in data?.promotions.slice(0, 2)"
            :key="banner.id"
            :to="banner.targetUrl"
            class="group relative isolate flex min-h-44 items-center overflow-hidden rounded border border-[#E5E5E5] bg-[#111111] transition-shadow hover:shadow-lg lg:min-h-0"
          >
            <picture class="absolute inset-0 -z-10">
              <source v-if="banner.mobileImageUrl" media="(max-width: 767px)" :srcset="banner.mobileImageUrl">
              <img
                :src="banner.imageUrl"
                alt=""
                aria-hidden="true"
                class="h-full w-full object-cover object-[72%_center] transition-transform duration-500 group-hover:scale-105"
              >
            </picture>
            <span class="absolute inset-0 -z-10 bg-gradient-to-r from-black/80 via-black/55 to-black/15" />
            <span class="block max-w-[76%] p-5 text-white sm:p-6">
              <span class="block text-base font-black leading-tight sm:text-lg">{{ banner.title }}</span>
              <span class="mt-2 block line-clamp-2 text-xs text-white/85">{{ banner.subtitle }}</span>
              <span class="mt-3 inline-flex items-center gap-2 rounded bg-[#F2C200] px-3 py-2 text-xs font-bold text-[#111111] transition-colors group-hover:bg-white">
                {{ banner.ctaLabel }}
                <BaseIcon name="arrow-right" :size="14" />
              </span>
            </span>
          </NuxtLink>
        </div>
      </section>

      <section class="grid grid-cols-1 gap-3 border-y border-[#E5E5E5] bg-white py-5 md:grid-cols-3">
        <article v-for="item in trustItems" :key="item.title" class="flex items-start gap-3 px-2">
          <span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F5F5F5] text-[#C8102E]">
            <BaseIcon :name="item.icon" :size="20" />
          </span>
          <span>
            <span class="block text-sm font-extrabold">{{ item.title }}</span>
            <span class="mt-1 block text-xs leading-relaxed text-[#555555]">{{ item.description }}</span>
          </span>
        </article>
      </section>

      <section v-for="section in productSections" :key="section.key" class="space-y-5">
        <div class="flex items-center justify-between gap-4 border-b border-[#E5E5E5] pb-3">
          <h2 class="flex items-center gap-2.5 text-lg font-black sm:text-xl">
            <BaseIcon :name="section.icon" :size="21" class="text-[#C8102E]" />
            {{ section.title }}
          </h2>
          <NuxtLink to="/search" class="shrink-0 text-xs font-extrabold tracking-wide text-[#111111] underline decoration-[#F2C200] decoration-2 underline-offset-4 hover:text-[#C8102E]">
            TÜMÜNÜ GÖR
          </NuxtLink>
        </div>
        <ProductGrid :products="section.products.slice(0, 4)" :columns="4" :loading="pending" :skeleton-count="4" @retry="refresh()" />
      </section>

      <section class="grid overflow-hidden rounded-lg border border-[#E5E5E5] bg-white md:grid-cols-2">
        <div class="relative min-h-64 overflow-hidden bg-[#111111] sm:min-h-80">
          <img
            src="/images/banners/hero-studyo-kurulum.svg"
            alt=""
            aria-hidden="true"
            class="absolute inset-0 h-full w-full object-cover"
          >
          <span class="absolute inset-0 bg-gradient-to-br from-black/10 via-transparent to-black/25" />
        </div>
        <div class="flex flex-col items-start justify-center p-6 sm:p-10 lg:p-12">
          <p class="text-xs font-bold uppercase tracking-[0.18em] text-[#C8102E]">Akor Müzik'in hikayesi</p>
          <h2 class="mt-3 text-2xl font-black leading-tight sm:text-3xl">Her notada yeni bir başlangıç</h2>
          <p class="mt-4 max-w-lg text-sm leading-relaxed text-[#555555]">
            Müziğe ilk adımını atanlardan sahneye hazırlananlara kadar, doğru sesi bulma yolculuğunda müzisyenlere eşlik ediyoruz.
          </p>
          <NuxtLink to="/about" class="mt-6 inline-flex items-center gap-2 rounded bg-[#F2C200] px-5 py-3 text-sm font-bold text-[#111111] transition-colors hover:bg-[#111111] hover:text-white">
            Hikayemizi Keşfet
            <BaseIcon name="arrow-right" :size="16" />
          </NuxtLink>
        </div>
      </section>

      <section class="flex flex-col items-center justify-between gap-3 rounded bg-[#F5F5F5] p-5 sm:flex-row sm:px-7">
        <div>
          <h2 class="text-base font-extrabold">Müzik danışmanlığına mı ihtiyacınız var?</h2>
          <p class="mt-1 text-sm text-[#555555]">Doğru ekipmanı seçmek için uzman ekibimize danışın.</p>
        </div>
        <NuxtLink to="/contact" class="inline-flex shrink-0 items-center gap-2 rounded bg-[#F2C200] px-5 py-3 text-sm font-bold text-[#111111] transition-colors hover:bg-[#111111] hover:text-white">
          Bize Ulaşın
          <BaseIcon name="arrow-right" :size="16" />
        </NuxtLink>
      </section>

      <section class="space-y-5">
        <div class="flex items-center justify-between gap-3 border-b border-[#E5E5E5] pb-3">
          <h2 class="text-xl font-black">Markalar</h2>
          <NuxtLink to="/brands" class="text-xs font-extrabold tracking-wide text-[#111111] underline decoration-[#F2C200] decoration-2 underline-offset-4 hover:text-[#C8102E]">TÜMÜNÜ GÖR</NuxtLink>
        </div>
        <div v-if="pending" class="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          <BaseSkeleton v-for="i in 12" :key="i" width="100%" height="88px" />
        </div>
        <div v-else-if="!(data?.brands.length)" class="text-sm text-[#888888]">Henüz marka bilgisi bulunmuyor.</div>
        <div v-else class="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          <NuxtLink
            v-for="brand in data.brands.slice(0, 12)"
            :key="brand.id"
            :to="`/brand/${brand.slug}`"
            class="group flex h-[88px] items-center justify-center rounded-lg border border-[#E5E5E5] bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C8102E] hover:bg-[#F5F5F5] hover:shadow-md"
          >
            <img :src="brand.logoUrl" :alt="brand.name" class="max-h-full max-w-full object-contain transition-transform duration-200 group-hover:scale-105">
          </NuxtLink>
        </div>
      </section>

      <section class="space-y-5">
        <div class="border-b border-[#E5E5E5] pb-3">
          <h2 class="text-xl font-black">Enstrüman ve Ekipman Kategorileri</h2>
        </div>
        <div v-if="pending" class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <BaseSkeleton v-for="i in 6" :key="i" width="100%" height="116px" />
        </div>
        <div v-else-if="!(data?.categories.length)" class="text-sm text-[#888888]">Henüz kategori bilgisi bulunmuyor.</div>
        <div v-else class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <CategoryCard
            v-for="category in data.categories.slice(0, 6)"
            :key="category.id"
            :title="category.name"
            :to="`/category/${category.slug}`"
            :image-url="category.imageUrl"
            :product-count="category.productCount"
          />
        </div>
        <div class="flex justify-center pt-2">
          <NuxtLink to="/search" class="inline-flex items-center gap-2 rounded bg-[#F2C200] px-6 py-3 text-sm font-extrabold text-[#111111] transition-colors hover:bg-[#111111] hover:text-white">
            TÜM KATEGORİLER
            <BaseIcon name="arrow-right" :size="16" />
          </NuxtLink>
        </div>
      </section>

      <NuxtLink to="/campaigns" class="group relative isolate flex min-h-48 items-center overflow-hidden rounded-lg bg-[#111111] px-6 py-8 text-white sm:px-10 lg:min-h-56">
        <span class="absolute -right-10 -top-20 -z-10 h-72 w-72 rounded-full bg-[#F2C200]/20 transition-transform duration-500 group-hover:scale-110" />
        <span class="absolute right-24 top-1/2 -z-10 hidden h-40 w-40 -translate-y-1/2 rounded-full border border-white/15 sm:block" />
        <span class="max-w-2xl">
          <span class="block text-xs font-bold uppercase tracking-[0.2em] text-[#F2C200]">Akor Müzik seçkisi</span>
          <span class="mt-2 block text-2xl font-black sm:text-3xl">PRO STÜDYO &amp; CUSTOM KOLEKSİYON</span>
          <span class="mt-2 block text-sm text-white/75">Kendi sesinizi ve sahne kurulumunuzu oluşturun.</span>
          <span class="mt-5 inline-flex items-center gap-2 rounded bg-[#F2C200] px-5 py-3 text-sm font-bold text-[#111111] transition-colors group-hover:bg-white">
            Koleksiyonu Keşfet
            <BaseIcon name="arrow-right" :size="16" />
          </span>
        </span>
        <BaseIcon name="package" :size="120" class="absolute right-8 hidden text-white/10 sm:block" />
      </NuxtLink>

      <section class="grid overflow-hidden rounded-lg border border-[#E5E5E5] bg-white md:grid-cols-2">
        <div class="relative min-h-64 overflow-hidden bg-[#F2C200] sm:min-h-80">
          <img
            src="/images/banners/home-mid-baslangic.svg"
            alt=""
            aria-hidden="true"
            class="absolute inset-0 h-full w-full object-cover"
          >
          <span class="absolute inset-0 bg-gradient-to-br from-[#F2C200]/10 via-transparent to-black/20" />
        </div>
        <div class="flex flex-col items-start justify-center p-6 sm:p-10 lg:p-12">
          <p class="text-xs font-bold uppercase tracking-[0.18em] text-[#C8102E]">Akor Akademi</p>
          <h2 class="mt-3 text-2xl font-black leading-tight sm:text-3xl">Öğrenmeye ilk notadan başlayın</h2>
          <p class="mt-4 max-w-lg text-sm leading-relaxed text-[#555555]">
            Başlangıç setleri, eğitim materyalleri ve enstrüman seçimi için hazırladığımız kaynaklarla müziğe güvenle adım atın.
          </p>
          <NuxtLink to="/category/enstruman-egitimi" class="mt-6 inline-flex items-center gap-2 rounded bg-[#F2C200] px-5 py-3 text-sm font-bold text-[#111111] transition-colors hover:bg-[#111111] hover:text-white">
            Eğitim Ürünlerini Gör
            <BaseIcon name="arrow-right" :size="16" />
          </NuxtLink>
        </div>
      </section>

      <section class="grid grid-cols-1 gap-4 md:grid-cols-3">
        <NuxtLink
          v-for="item in bottomShowcase"
          :key="item.title"
          :to="item.to"
          class="group flex min-h-40 items-center justify-between gap-4 rounded-lg bg-[#111111] p-5 text-white transition-colors hover:bg-[#242424] sm:p-6"
        >
          <span>
            <span class="block text-lg font-extrabold">{{ item.title }}</span>
            <span class="mt-2 block max-w-xs text-sm leading-relaxed text-white/70">{{ item.description }}</span>
            <span class="mt-4 inline-flex items-center gap-2 text-xs font-bold text-[#F2C200]">
              Keşfet <BaseIcon name="arrow-right" :size="14" />
            </span>
          </span>
          <BaseIcon :name="item.icon" :size="34" class="shrink-0 text-[#F2C200]" />
        </NuxtLink>
      </section>
    </template>
  </div>
</template>