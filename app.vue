<script setup lang="ts">
import { onMounted } from 'vue'
import { useAuthStore } from '~/stores/auth'
import { useCartStore } from '~/stores/cart'
import { useFavoritesStore } from '~/stores/favorites'

const authStore = useAuthStore()
const cartStore = useCartStore()
const favoritesStore = useFavoritesStore()

useHead({
  htmlAttrs: {
    lang: 'tr'
  },
  titleTemplate: (titleChunk) =>
    titleChunk ? `${titleChunk} | Akor Müzik` : 'Akor Müzik — Müzik Aletleri ve Ses Teknolojileri',
  meta: [
    {
      name: 'description',
      content:
        'Piyanodan gitara, davuldan stüdyo ekipmanlarına kadar enstrüman ve ses teknolojilerini Akor Müzik güvencesiyle keşfedin.'
    },
    { name: 'theme-color', content: '#111111' }
  ]
})

onMounted(() => {
  void authStore.initAuth()
  void cartStore.initCart()
  void favoritesStore.initFavorites()
})
</script>

<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
