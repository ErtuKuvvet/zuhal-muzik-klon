import { storeToRefs } from 'pinia'
import { useAuthStore, type UpdateProfilePayload } from '~/stores/auth'
import { useCartStore } from '~/stores/cart'
import { useFavoritesStore } from '~/stores/favorites'

export function translateAuthError(codeOrMessage: string): string {
  switch (codeOrMessage) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'E-posta adresi veya şifre hatalı.'
    case 'auth/email-already-in-use':
      return 'Bu e-posta adresi zaten kullanımda.'
    case 'auth/weak-password':
      return 'Şifreniz en az 6 karakter olmalıdır.'
    case 'auth/invalid-email':
      return 'Lütfen geçerli bir e-posta adresi girin.'
    case 'auth/too-many-requests':
      return 'Çok fazla başarısız deneme yapıldı. Lütfen daha sonra tekrar deneyin.'
    case 'auth/network-request-failed':
      return 'Ağ bağlantısı hatası. İnternet bağlantınızı kontrol edin.'
    case 'auth/user-disabled':
      return 'Bu hesap devre dışı bırakılmıştır.'
    default:
      return codeOrMessage || 'Kimlik doğrulama sırasında bir hata oluştu.'
  }
}

export function useAuth() {
  const authStore = useAuthStore()
  const cartStore = useCartStore()
  const favoritesStore = useFavoritesStore()

  const { user, isInitialized, isLoading, error, isFirebaseReady, isAuthenticated } =
    storeToRefs(authStore)

  async function initAuth(): Promise<void> {
    await authStore.initAuth()
  }

  async function login(email: string, password: string): Promise<boolean> {
    const ok = await authStore.login(email, password)
    if (ok) {
      await Promise.all([cartStore.syncAfterLogin(), favoritesStore.syncAfterLogin()])
    }
    return ok
  }

  async function register(
    fullName: string,
    email: string,
    password: string,
    phone?: string
  ): Promise<boolean> {
    const ok = await authStore.register(fullName, email, password, phone)
    if (ok) {
      await Promise.all([cartStore.syncAfterLogin(), favoritesStore.syncAfterLogin()])
    }
    return ok
  }

  async function logout(): Promise<void> {
    await authStore.logout()
  }

  async function resetPassword(email: string): Promise<boolean> {
    return authStore.resetPassword(email)
  }

  async function updateProfile(payload: UpdateProfilePayload): Promise<boolean> {
    return authStore.updateProfile(payload)
  }

  return {
    user,
    isInitialized,
    isLoading,
    error,
    isFirebaseReady,
    isAuthenticated,
    initAuth,
    login,
    register,
    logout,
    resetPassword,
    updateProfile,
    translateAuthError
  }
}
