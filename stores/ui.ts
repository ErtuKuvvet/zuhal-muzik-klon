import { ref } from 'vue'
import { defineStore } from 'pinia'
import type { Address, Product, ToastMessage } from '~/types'

export const useUiStore = defineStore('ui', () => {
  const isMiniCartOpen = ref(false)
  const isMobileMenuOpen = ref(false)
  const isMobileFilterOpen = ref(false)
  const isLoginModalOpen = ref(false)
  const isAddressModalOpen = ref(false)
  const editingAddress = ref<Address | null>(null)
  const quickViewProduct = ref<Product | null>(null)
  const toasts = ref<ToastMessage[]>([])

  function openMiniCart() {
    isMiniCartOpen.value = true
  }

  function closeMiniCart() {
    isMiniCartOpen.value = false
  }

  function toggleMiniCart() {
    isMiniCartOpen.value = !isMiniCartOpen.value
  }

  function openMobileMenu() {
    isMobileMenuOpen.value = true
  }

  function closeMobileMenu() {
    isMobileMenuOpen.value = false
  }

  function openMobileFilter() {
    isMobileFilterOpen.value = true
  }

  function closeMobileFilter() {
    isMobileFilterOpen.value = false
  }

  function openLoginModal() {
    isLoginModalOpen.value = true
  }

  function closeLoginModal() {
    isLoginModalOpen.value = false
  }

  function openAddressModal(address?: Address | null) {
    editingAddress.value = address ?? null
    isAddressModalOpen.value = true
  }

  function closeAddressModal() {
    isAddressModalOpen.value = false
    editingAddress.value = null
  }

  function openQuickView(product: Product) {
    quickViewProduct.value = product
  }

  function closeQuickView() {
    quickViewProduct.value = null
  }

  function closeAllOverlays() {
    isMiniCartOpen.value = false
    isMobileMenuOpen.value = false
    isMobileFilterOpen.value = false
    isLoginModalOpen.value = false
    isAddressModalOpen.value = false
    editingAddress.value = null
    quickViewProduct.value = null
  }

  function addToast(toast: Omit<ToastMessage, 'id'> & { id?: string }): string {
    const id = toast.id || `toast-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    const nextToast: ToastMessage = {
      id,
      type: toast.type,
      title: toast.title,
      message: toast.message,
      duration: toast.duration ?? 3500
    }
    toasts.value = [...toasts.value, nextToast]
    return id
  }

  function removeToast(id: string) {
    toasts.value = toasts.value.filter((item) => item.id !== id)
  }

  return {
    isMiniCartOpen,
    isMobileMenuOpen,
    isMobileFilterOpen,
    isLoginModalOpen,
    isAddressModalOpen,
    editingAddress,
    quickViewProduct,
    toasts,
    openMiniCart,
    closeMiniCart,
    toggleMiniCart,
    openMobileMenu,
    closeMobileMenu,
    openMobileFilter,
    closeMobileFilter,
    openLoginModal,
    closeLoginModal,
    openAddressModal,
    closeAddressModal,
    openQuickView,
    closeQuickView,
    closeAllOverlays,
    addToast,
    removeToast
  }
})
