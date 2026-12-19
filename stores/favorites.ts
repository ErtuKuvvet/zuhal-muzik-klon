import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { useAuthStore } from './auth'

const FAVORITES_STORAGE_KEY = 'zml_guest_favorites_v1'

function readLocalFavorites(): string[] {
  if (!import.meta.client) {
    return []
  }
  try {
    const raw = window.localStorage.getItem(FAVORITES_STORAGE_KEY)
    if (!raw) {
      return []
    }
    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : []
  } catch {
    return []
  }
}

function writeLocalFavorites(ids: string[]): void {
  if (!import.meta.client) {
    return
  }
  try {
    window.localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(ids))
  } catch (err) {
    console.error('[FavoritesStore] localStorage yazma hatası:', err)
  }
}

export const useFavoritesStore = defineStore('favorites', () => {
  const productIds = ref<string[]>([])
  const isLoading = ref(false)
  const isInitialized = ref(false)

  const count = computed(() => productIds.value.length)

  function isFavorite(productId: string): boolean {
    return productIds.value.includes(productId)
  }

  function getFirestoreIfSignedIn() {
    if (!import.meta.client) {
      return { db: null, userId: null }
    }
    const authStore = useAuthStore()
    const nuxtApp = useNuxtApp()
    if (nuxtApp.$firebaseReady && nuxtApp.$db && authStore.user) {
      return { db: nuxtApp.$db, userId: authStore.user.id }
    }
    return { db: null, userId: null }
  }

  async function persistFavorites(): Promise<void> {
    if (!import.meta.client) {
      return
    }
    const { db, userId } = getFirestoreIfSignedIn()
    if (db && userId) {
      try {
        await setDoc(doc(db, 'favorites', userId), {
          userId,
          productIds: productIds.value,
          updatedAt: new Date().toISOString()
        })
      } catch (err) {
        console.error('[FavoritesStore] Firestore favori kaydetme hatası:', err)
      }
    } else {
      writeLocalFavorites(productIds.value)
    }
  }

  async function initFavorites(): Promise<void> {
    if (!import.meta.client || isInitialized.value) {
      return
    }

    isLoading.value = true
    try {
      const authStore = useAuthStore()
      await authStore.initAuth()

      const { db, userId } = getFirestoreIfSignedIn()
      if (db && userId) {
        const snapshot = await getDoc(doc(db, 'favorites', userId))
        if (snapshot.exists()) {
          const data = snapshot.data() as { productIds?: string[] }
          productIds.value = Array.isArray(data.productIds) ? data.productIds : []
        } else {
          productIds.value = readLocalFavorites()
          if (productIds.value.length > 0) {
            await persistFavorites()
            window.localStorage.removeItem(FAVORITES_STORAGE_KEY)
          }
        }
      } else {
        productIds.value = readLocalFavorites()
      }
      isInitialized.value = true
    } catch (err) {
      console.error('[FavoritesStore] Favoriler başlatma hatası:', err)
      productIds.value = readLocalFavorites()
      isInitialized.value = true
    } finally {
      isLoading.value = false
    }
  }

  async function toggleFavorite(productId: string): Promise<boolean> {
    const exists = isFavorite(productId)
    if (exists) {
      productIds.value = productIds.value.filter((id) => id !== productId)
    } else {
      productIds.value = [...productIds.value, productId]
    }
    await persistFavorites()
    return !exists
  }

  async function syncAfterLogin(): Promise<void> {
    if (!import.meta.client) {
      return
    }
    const { db, userId } = getFirestoreIfSignedIn()
    if (!db || !userId) {
      return
    }

    isLoading.value = true
    try {
      const guestIds = readLocalFavorites()
      const snapshot = await getDoc(doc(db, 'favorites', userId))
      const remoteIds = snapshot.exists()
        ? ((snapshot.data() as { productIds?: string[] }).productIds ?? [])
        : []

      productIds.value = Array.from(new Set([...remoteIds, ...guestIds]))
      await persistFavorites()
      window.localStorage.removeItem(FAVORITES_STORAGE_KEY)
      isInitialized.value = true
    } catch (err) {
      console.error('[FavoritesStore] Giriş sonrası favori birleştirme hatası:', err)
    } finally {
      isLoading.value = false
    }
  }

  return {
    productIds,
    isLoading,
    isInitialized,
    count,
    isFavorite,
    initFavorites,
    toggleFavorite,
    syncAfterLogin
  }
})
