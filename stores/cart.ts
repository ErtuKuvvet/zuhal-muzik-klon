import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import type { CartItem, Product } from '~/types'
import { SHIPPING_OPTIONS } from '~/utils/constants'
import { useAuthStore } from './auth'

const CART_STORAGE_KEY = 'zml_guest_cart_v1'
const DEFAULT_SHIPPING = SHIPPING_OPTIONS[0]

function itemMatches(item: CartItem, productId: string, selectedColor?: string): boolean {
  return item.productId === productId && (item.selectedColor || '') === (selectedColor || '')
}

function readLocalCart(): CartItem[] {
  if (!import.meta.client) {
    return []
  }
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY)
    if (!raw) {
      return []
    }
    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed) ? (parsed as CartItem[]) : []
  } catch {
    return []
  }
}

function writeLocalCart(items: CartItem[]): void {
  if (!import.meta.client) {
    return
  }
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
  } catch (err) {
    console.error('[CartStore] localStorage yazma hatası:', err)
  }
}

function mergeCartItems(primary: CartItem[], incoming: CartItem[]): CartItem[] {
  const result = primary.map((item) => ({ ...item }))
  for (const next of incoming) {
    const existing = result.find((i) => itemMatches(i, next.productId, next.selectedColor))
    if (existing) {
      existing.quantity = Math.min(Math.max(1, existing.maxStock), existing.quantity + next.quantity)
    } else {
      result.push({ ...next })
    }
  }
  return result
}

export const useCartStore = defineStore('cart', () => {
  const items = ref<CartItem[]>([])
  const isLoading = ref(false)
  const isInitialized = ref(false)

  const totalItems = computed(() =>
    items.value.reduce((sum, item) => sum + item.quantity, 0)
  )

  const subtotal = computed(() =>
    items.value.reduce((sum, item) => sum + item.price * item.quantity, 0)
  )

  const shippingCost = computed(() => {
    if (items.value.length === 0) {
      return 0
    }
    const threshold = DEFAULT_SHIPPING?.freeThreshold ?? 3500
    const fee = DEFAULT_SHIPPING?.fee ?? 99
    return subtotal.value >= threshold ? 0 : fee
  })

  const total = computed(() => subtotal.value + shippingCost.value)
  const isEmpty = computed(() => items.value.length === 0)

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

  async function persistCart(): Promise<void> {
    if (!import.meta.client) {
      return
    }
    const { db, userId } = getFirestoreIfSignedIn()
    if (db && userId) {
      try {
        await setDoc(doc(db, 'carts', userId), {
          userId,
          items: items.value.map((item) => ({
            productId: item.productId,
            slug: item.slug,
            name: item.name,
            brandName: item.brandName,
            thumbnailUrl: item.thumbnailUrl,
            price: item.price,
            originalPrice: item.originalPrice,
            quantity: item.quantity,
            maxStock: item.maxStock,
            ...(item.selectedColor ? { selectedColor: item.selectedColor } : {})
          })),
          updatedAt: new Date().toISOString()
        })
      } catch (err) {
        console.error('[CartStore] Firestore sepet kaydetme hatası:', err)
      }
    } else {
      writeLocalCart(items.value)
    }
  }

  async function initCart(): Promise<void> {
    if (!import.meta.client) {
      return
    }
    if (isInitialized.value) {
      return
    }

    isLoading.value = true
    try {
      const authStore = useAuthStore()
      await authStore.initAuth()

      const { db, userId } = getFirestoreIfSignedIn()
      if (db && userId) {
        const snapshot = await getDoc(doc(db, 'carts', userId))
        if (snapshot.exists()) {
          const data = snapshot.data() as { items?: CartItem[] }
          items.value = Array.isArray(data.items) ? data.items : []
        } else {
          items.value = readLocalCart()
          if (items.value.length > 0) {
            await persistCart()
            window.localStorage.removeItem(CART_STORAGE_KEY)
          }
        }
      } else {
        items.value = readLocalCart()
      }
      isInitialized.value = true
    } catch (err) {
      console.error('[CartStore] Sepet başlatma hatası:', err)
      items.value = readLocalCart()
      isInitialized.value = true
    } finally {
      isLoading.value = false
    }
  }

  async function addItem(
    product: Product,
    quantity = 1,
    selectedColor?: string
  ): Promise<void> {
    const safeQty = Math.max(1, Math.min(quantity, Math.max(1, product.stock)))
    const existing = items.value.find((i) => itemMatches(i, product.id, selectedColor))

    if (existing) {
      existing.quantity = Math.min(Math.max(1, product.stock), existing.quantity + safeQty)
      existing.price = product.price
      existing.originalPrice = product.originalPrice
      existing.maxStock = product.stock
    } else {
      items.value.push({
        productId: product.id,
        slug: product.slug,
        name: product.name,
        brandName: product.brandName,
        thumbnailUrl: product.thumbnailUrl,
        price: product.price,
        originalPrice: product.originalPrice,
        quantity: safeQty,
        maxStock: Math.max(1, product.stock),
        selectedColor: selectedColor || undefined
      })
    }

    await persistCart()
  }

  async function updateQuantity(
    productId: string,
    selectedColor: string | undefined,
    quantity: number
  ): Promise<void> {
    const target = items.value.find((i) => itemMatches(i, productId, selectedColor))
    if (!target) {
      return
    }
    if (quantity <= 0) {
      await removeItem(productId, selectedColor)
      return
    }
    target.quantity = Math.min(Math.max(1, target.maxStock), quantity)
    await persistCart()
  }

  async function removeItem(
    productId: string,
    selectedColor?: string
  ): Promise<void> {
    items.value = items.value.filter((i) => !itemMatches(i, productId, selectedColor))
    await persistCart()
  }

  async function clearCart(): Promise<void> {
    items.value = []
    await persistCart()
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
      const guestItems = readLocalCart()
      const snapshot = await getDoc(doc(db, 'carts', userId))
      const remoteItems = snapshot.exists()
        ? ((snapshot.data() as { items?: CartItem[] }).items ?? [])
        : []

      items.value = mergeCartItems(remoteItems, guestItems)
      await persistCart()
      window.localStorage.removeItem(CART_STORAGE_KEY)
      isInitialized.value = true
    } catch (err) {
      console.error('[CartStore] Giriş sonrası sepet birleştirme hatası:', err)
    } finally {
      isLoading.value = false
    }
  }

  return {
    items,
    isLoading,
    isInitialized,
    totalItems,
    subtotal,
    shippingCost,
    total,
    isEmpty,
    initCart,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    syncAfterLogin
  }
})
