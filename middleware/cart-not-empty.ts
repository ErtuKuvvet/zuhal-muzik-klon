import { useCartStore } from '~/stores/cart'
import { useToast } from '~/composables/useToast'

export default defineNuxtRouteMiddleware(async () => {
  if (import.meta.server) {
    return
  }

  const cartStore = useCartStore()
  await cartStore.initCart()

  if (cartStore.isEmpty) {
    useToast().warning('Ödeme adımına geçmek için sepetinize ürün ekleyin.')
    return navigateTo('/cart')
  }
})
