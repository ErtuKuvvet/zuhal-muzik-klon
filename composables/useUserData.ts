import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where
} from 'firebase/firestore'
import type { Address, Order, Review } from '~/types'
import { useAuthStore } from '~/stores/auth'

const FIREBASE_NOT_READY_ERROR =
  'Firebase bağlantısı hazır değil. Lütfen .env ayarlarınızı kontrol edin.'
const AUTH_REQUIRED_ERROR = 'Bu işlem için giriş yapmalısınız.'

export interface SaveAddressInput {
  id?: string
  title: string
  fullName: string
  phone: string
  city: string
  district: string
  neighborhood: string
  streetAddress: string
  postalCode: string
  isDefault?: boolean
}

export interface CreateOrderInput {
  items: Order['items']
  shippingAddress: Address
  paymentMethod: Order['paymentMethod']
  subtotal: number
  discountTotal: number
  shippingFee: number
  totalAmount: number
  note?: string
}

export interface SubmitReviewInput {
  productId: string
  rating: number
  title: string
  comment: string
  isVerifiedPurchase?: boolean
}

function sortByCreatedDesc<T extends { createdAt: string }>(list: T[]): T[] {
  return [...list].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )
}

export function useUserData() {
  function getContext() {
    if (!import.meta.client) {
      throw new Error('Bu işlem yalnızca tarayıcı ortamında çalıştırılabilir.')
    }
    const nuxtApp = useNuxtApp()
    if (!nuxtApp.$firebaseReady || !nuxtApp.$db) {
      throw new Error(FIREBASE_NOT_READY_ERROR)
    }
    return { db: nuxtApp.$db }
  }

  function requireSignedInUser() {
    const authStore = useAuthStore()
    if (!authStore.user) {
      throw new Error(AUTH_REQUIRED_ERROR)
    }
    return authStore.user
  }

  // ---------------------------------------------------------------------------
  // Addresses
  // ---------------------------------------------------------------------------
  async function fetchAddresses(): Promise<Address[]> {
    const { db } = getContext()
    const user = requireSignedInUser()

    const q = query(collection(db, 'addresses'), where('userId', '==', user.id))
    const snapshot = await getDocs(q)
    const list = snapshot.docs.map((d) => ({ ...(d.data() as Address), id: d.id }))
    return sortByCreatedDesc(list)
  }

  async function saveAddress(input: SaveAddressInput): Promise<Address> {
    const { db } = getContext()
    const user = requireSignedInUser()
    const now = new Date().toISOString()

    const isEditing = Boolean(input.id)
    const addressRef = isEditing && input.id
      ? doc(db, 'addresses', input.id)
      : doc(collection(db, 'addresses'))

    if (input.isDefault) {
      const existing = await fetchAddresses()
      await Promise.all(
        existing
          .filter((a) => a.id !== addressRef.id && a.isDefault)
          .map((a) => updateDoc(doc(db, 'addresses', a.id), { isDefault: false }))
      )
    }

    const existingSnap = isEditing ? await getDoc(addressRef) : null
    const createdAt = existingSnap?.exists()
      ? (existingSnap.data() as Partial<Address>).createdAt || now
      : now

    const address: Address = {
      id: addressRef.id,
      userId: user.id,
      title: input.title.trim(),
      fullName: input.fullName.trim(),
      phone: input.phone.trim(),
      city: input.city.trim(),
      district: input.district.trim(),
      neighborhood: input.neighborhood.trim(),
      streetAddress: input.streetAddress.trim(),
      postalCode: input.postalCode.trim(),
      isDefault: Boolean(input.isDefault),
      createdAt
    }

    await setDoc(addressRef, address)
    return address
  }

  async function deleteAddress(addressId: string): Promise<void> {
    const { db } = getContext()
    requireSignedInUser()
    await deleteDoc(doc(db, 'addresses', addressId))
  }

  async function setDefaultAddress(addressId: string): Promise<void> {
    const { db } = getContext()
    const addresses = await fetchAddresses()
    await Promise.all(
      addresses.map((addr) =>
        updateDoc(doc(db, 'addresses', addr.id), {
          isDefault: addr.id === addressId
        })
      )
    )
  }

  // ---------------------------------------------------------------------------
  // Orders
  // ---------------------------------------------------------------------------
  async function fetchOrders(): Promise<Order[]> {
    const { db } = getContext()
    const user = requireSignedInUser()

    const q = query(collection(db, 'orders'), where('userId', '==', user.id))
    const snapshot = await getDocs(q)
    const list = snapshot.docs.map((d) => ({ ...(d.data() as Order), id: d.id }))
    return sortByCreatedDesc(list)
  }

  async function fetchOrderById(orderId: string): Promise<Order | null> {
    const { db } = getContext()
    const user = requireSignedInUser()
    const snapshot = await getDoc(doc(db, 'orders', orderId))
    if (!snapshot.exists()) {
      return null
    }
    const order = { ...(snapshot.data() as Order), id: snapshot.id }
    return order.userId === user.id ? order : null
  }

  async function createOrder(input: CreateOrderInput): Promise<Order> {
    const { db } = getContext()
    const user = requireSignedInUser()
    const now = new Date().toISOString()

    const orderRef = doc(collection(db, 'orders'))
    const orderNumber = `ZML-${Date.now().toString().slice(-8)}`

    const order: Order = {
      id: orderRef.id,
      orderNumber,
      userId: user.id,
      items: input.items,
      shippingAddress: input.shippingAddress,
      paymentMethod: input.paymentMethod,
      status: 'confirmed',
      subtotal: input.subtotal,
      discountTotal: input.discountTotal,
      shippingFee: input.shippingFee,
      totalAmount: input.totalAmount,
      ...(input.note?.trim() ? { note: input.note.trim() } : {}),
      createdAt: now,
      updatedAt: now
    }

    await setDoc(orderRef, order)
    return order
  }

  // ---------------------------------------------------------------------------
  // Reviews
  // ---------------------------------------------------------------------------
  async function fetchUserReviews(): Promise<Review[]> {
    const { db } = getContext()
    const user = requireSignedInUser()

    const q = query(collection(db, 'reviews'), where('userId', '==', user.id))
    const snapshot = await getDocs(q)
    const list = snapshot.docs.map((d) => ({ ...(d.data() as Review), id: d.id }))
    return sortByCreatedDesc(list)
  }

  async function fetchProductReviews(productId: string): Promise<Review[]> {
    const { db } = getContext()

    const q = query(collection(db, 'reviews'), where('productId', '==', productId))
    const snapshot = await getDocs(q)
    const list = snapshot.docs.map((d) => ({ ...(d.data() as Review), id: d.id }))
    return sortByCreatedDesc(list)
  }

  async function submitReview(input: SubmitReviewInput): Promise<Review> {
    const { db } = getContext()
    const user = requireSignedInUser()
    const now = new Date().toISOString()

    const reviewRef = doc(collection(db, 'reviews'))
    const review: Review = {
      id: reviewRef.id,
      productId: input.productId,
      userId: user.id,
      userName: user.displayName || 'Müziksever',
      rating: Math.min(5, Math.max(1, Math.round(input.rating))),
      title: input.title.trim(),
      comment: input.comment.trim(),
      isVerifiedPurchase: Boolean(input.isVerifiedPurchase),
      createdAt: now
    }

    await setDoc(reviewRef, review)
    return review
  }

  async function deleteReview(reviewId: string): Promise<void> {
    const { db } = getContext()
    requireSignedInUser()
    await deleteDoc(doc(db, 'reviews', reviewId))
  }

  return {
    fetchAddresses,
    saveAddress,
    deleteAddress,
    setDefaultAddress,
    fetchOrders,
    fetchOrderById,
    createOrder,
    fetchUserReviews,
    fetchProductReviews,
    submitReview,
    deleteReview
  }
}
