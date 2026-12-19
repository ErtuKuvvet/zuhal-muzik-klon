import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
  updateProfile as updateFirebaseProfile,
  type User as FirebaseUser
} from 'firebase/auth'
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore'
import type { User } from '~/types'

export interface UpdateProfilePayload {
  displayName?: string
  phone?: string
  photoUrl?: string
}

const FIREBASE_NOT_READY_MESSAGE =
  'Firebase bağlantısı henüz yapılandırılmamış. Lütfen .env dosyanızdaki Firebase ayarlarını tamamlayın.'

function getFirebaseCode(err: unknown): string {
  if (typeof err === 'object' && err !== null && 'code' in err) {
    return String((err as { code: unknown }).code)
  }
  return ''
}

function mapAuthErrorToMessage(err: unknown): string {
  const code = getFirebaseCode(err)
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'E-posta adresi veya şifre hatalı.'
    case 'auth/email-already-in-use':
      return 'Bu e-posta adresi ile zaten bir hesap bulunuyor.'
    case 'auth/weak-password':
      return 'Şifreniz en az 6 karakter uzunluğunda olmalıdır.'
    case 'auth/invalid-email':
      return 'Lütfen geçerli bir e-posta adresi girin.'
    case 'auth/too-many-requests':
      return 'Çok fazla başarısız deneme yapıldı. Lütfen biraz sonra tekrar deneyin.'
    case 'auth/network-request-failed':
      return 'İnternet bağlantınızı kontrol edip tekrar deneyin.'
    default:
      if (err instanceof Error && err.message) {
        return err.message
      }
      return 'İşlem sırasında beklenmeyen bir hata oluştu.'
  }
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const isInitialized = ref(false)
  const isLoading = ref(false)
  const error = ref<string | null>(null)
  const isFirebaseReady = ref(false)

  const isAuthenticated = computed(() => Boolean(user.value))

  let initPromise: Promise<void> | null = null
  let unsubscribeAuth: (() => void) | null = null

  function getClientFirebase() {
    if (!import.meta.client) {
      return { auth: null, db: null, ready: false }
    }
    const nuxtApp = useNuxtApp()
    const ready = Boolean(nuxtApp.$firebaseReady && nuxtApp.$auth && nuxtApp.$db)
    isFirebaseReady.value = ready
    return {
      auth: ready ? nuxtApp.$auth : null,
      db: ready ? nuxtApp.$db : null,
      ready
    }
  }

  async function loadOrBuildUserProfile(fbUser: FirebaseUser): Promise<User> {
    const { db } = getClientFirebase()
    const now = new Date().toISOString()

    const fallback: User = {
      id: fbUser.uid,
      email: fbUser.email || '',
      displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'Müziksever',
      phone: fbUser.phoneNumber || undefined,
      photoUrl: fbUser.photoURL || undefined,
      role: 'customer',
      createdAt: fbUser.metadata.creationTime || now,
      updatedAt: now
    }

    if (!db) {
      return fallback
    }

    try {
      const userRef = doc(db, 'users', fbUser.uid)
      const snapshot = await getDoc(userRef)
      if (snapshot.exists()) {
        const data = snapshot.data() as Partial<User>
        return {
          ...fallback,
          ...data,
          id: fbUser.uid,
          email: data.email || fallback.email,
          displayName: data.displayName || fallback.displayName
        }
      }
    } catch (err) {
      console.error('[AuthStore] Kullanıcı profili okunamadı:', err)
    }

    return fallback
  }

  function initAuth(): Promise<void> {
    if (!import.meta.client) {
      return Promise.resolve()
    }
    if (isInitialized.value) {
      return Promise.resolve()
    }
    if (initPromise) {
      return initPromise
    }

    const { auth, ready } = getClientFirebase()
    if (!ready || !auth) {
      isInitialized.value = true
      return Promise.resolve()
    }

    initPromise = new Promise<void>((resolve) => {
      let resolved = false

      if (unsubscribeAuth) {
        unsubscribeAuth()
      }

      unsubscribeAuth = onAuthStateChanged(auth, async (fbUser) => {
        if (fbUser) {
          user.value = await loadOrBuildUserProfile(fbUser)
        } else {
          user.value = null
        }
        isInitialized.value = true
        if (!resolved) {
          resolved = true
          resolve()
        }
      })
    })

    return initPromise
  }

  async function login(email: string, password: string): Promise<boolean> {
    error.value = null
    const { auth, ready } = getClientFirebase()
    if (!ready || !auth) {
      error.value = FIREBASE_NOT_READY_MESSAGE
      return false
    }

    isLoading.value = true
    try {
      const credential = await signInWithEmailAndPassword(auth, email.trim(), password)
      user.value = await loadOrBuildUserProfile(credential.user)
      isInitialized.value = true
      return true
    } catch (err) {
      error.value = mapAuthErrorToMessage(err)
      return false
    } finally {
      isLoading.value = false
    }
  }

  async function register(
    fullName: string,
    email: string,
    password: string,
    phone?: string
  ): Promise<boolean> {
    error.value = null
    const { auth, db, ready } = getClientFirebase()
    if (!ready || !auth || !db) {
      error.value = FIREBASE_NOT_READY_MESSAGE
      return false
    }

    isLoading.value = true
    try {
      const credential = await createUserWithEmailAndPassword(auth, email.trim(), password)
      const trimmedName = fullName.trim()

      await updateFirebaseProfile(credential.user, {
        displayName: trimmedName
      })

      const now = new Date().toISOString()
      const newUser: User = {
        id: credential.user.uid,
        email: credential.user.email || email.trim(),
        displayName: trimmedName,
        phone: phone?.trim() || undefined,
        role: 'customer',
        createdAt: now,
        updatedAt: now
      }

      const firestorePayload: Record<string, string> = {
        id: newUser.id,
        email: newUser.email,
        displayName: newUser.displayName,
        role: newUser.role,
        createdAt: newUser.createdAt,
        updatedAt: newUser.updatedAt
      }
      if (newUser.phone) {
        firestorePayload.phone = newUser.phone
      }

      await setDoc(doc(db, 'users', credential.user.uid), firestorePayload)
      user.value = newUser
      isInitialized.value = true
      return true
    } catch (err) {
      error.value = mapAuthErrorToMessage(err)
      return false
    } finally {
      isLoading.value = false
    }
  }

  async function logout(): Promise<void> {
    error.value = null
    const { auth, ready } = getClientFirebase()
    if (!ready || !auth) {
      user.value = null
      return
    }

    isLoading.value = true
    try {
      await signOut(auth)
      user.value = null
    } catch (err) {
      error.value = mapAuthErrorToMessage(err)
    } finally {
      isLoading.value = false
    }
  }

  async function resetPassword(email: string): Promise<boolean> {
    error.value = null
    const { auth, ready } = getClientFirebase()
    if (!ready || !auth) {
      error.value = FIREBASE_NOT_READY_MESSAGE
      return false
    }

    isLoading.value = true
    try {
      await sendPasswordResetEmail(auth, email.trim())
      return true
    } catch (err) {
      error.value = mapAuthErrorToMessage(err)
      return false
    } finally {
      isLoading.value = false
    }
  }

  async function updateProfile(payload: UpdateProfilePayload): Promise<boolean> {
    error.value = null
    const { auth, db, ready } = getClientFirebase()
    if (!ready || !auth || !db) {
      error.value = FIREBASE_NOT_READY_MESSAGE
      return false
    }
    if (!user.value || !auth.currentUser) {
      error.value = 'Profilinizi güncellemek için giriş yapmalısınız.'
      return false
    }

    isLoading.value = true
    try {
      const now = new Date().toISOString()
      const updates: Record<string, string> = { updatedAt: now }
      if (payload.displayName !== undefined) {
        updates.displayName = payload.displayName.trim()
      }
      if (payload.phone !== undefined) {
        updates.phone = payload.phone.trim()
      }
      if (payload.photoUrl !== undefined) {
        updates.photoUrl = payload.photoUrl.trim()
      }

      if (payload.displayName !== undefined || payload.photoUrl !== undefined) {
        await updateFirebaseProfile(auth.currentUser, {
          displayName: payload.displayName?.trim() ?? auth.currentUser.displayName,
          photoURL: payload.photoUrl?.trim() ?? auth.currentUser.photoURL
        })
      }

      await updateDoc(doc(db, 'users', user.value.id), updates)

      user.value = {
        ...user.value,
        displayName: payload.displayName?.trim() ?? user.value.displayName,
        phone: payload.phone !== undefined ? payload.phone.trim() || undefined : user.value.phone,
        photoUrl: payload.photoUrl !== undefined ? payload.photoUrl.trim() || undefined : user.value.photoUrl,
        updatedAt: now
      }
      return true
    } catch (err) {
      error.value = mapAuthErrorToMessage(err)
      return false
    } finally {
      isLoading.value = false
    }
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
    updateProfile
  }
})
