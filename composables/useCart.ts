import { storeToRefs } from 'pinia'
import type { Product } from '~/types'
import { useCartStore } from '~/stores/cart'
import { useUiStore } from '~/stores/ui'
import { useToast } from './useToast'

export interface AddToCartOptions {
  quantity?: number
  selectedColor?: string
  openMiniCart?: boolean
  silent?: boolean
}

export function useCart() {
  const cartStore = useCartStore()
  const uiStore = useUiStore()
  const toast = useToast()

  const { items, isLoading, isInitialized, totalItems, subtotal, shippingCost, total, isEmpty } =
    storeToRefs(cartStore)

  async function initCart(): Promise<void> {
    await cartStore.initCart()
  }

  async function addToCart(product: Product, options: AddToCartOptions = {}): Promise<void> {
    if (!product.inStock || product.stock <= 0) {
      if (!options.silent) {
        toast.warning('Ürün stokta bulunmuyor', product.name)
      }
      return
    }

    await cartStore.addItem(product, options.quantity ?? 1, options.selectedColor)

    if (!options.silent) {
      toast.success('Sepete eklendi', product.name)
    }

    if (options.openMiniCart) {
      uiStore.openMiniCart()
    }
  }

  async function updateQuantity(
    productId: string,
    selectedColor: string | undefined,
    quantity: number
  ): Promise<void> {
    await cartStore.updateQuantity(productId, selectedColor, quantity)
  }

  async function removeFromCart(productId: string, selectedColor?: string): Promise<void> {
    await cartStore.removeItem(productId, selectedColor)
    toast.info('Ürün sepetten çıkarıldı')
  }

  async function clearCart(): Promise<void> {
    await cartStore.clearCart()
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
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart
  }
}
