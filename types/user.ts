export interface User {
  id: string
  email: string
  displayName: string
  phone?: string
  photoUrl?: string
  role: 'customer' | 'admin'
  createdAt: string
  updatedAt: string
}

export interface Address {
  id: string
  userId: string
  title: string
  fullName: string
  phone: string
  city: string
  district: string
  neighborhood: string
  streetAddress: string
  postalCode: string
  isDefault: boolean
  createdAt: string
}

export interface CartItem {
  productId: string
  slug: string
  name: string
  brandName: string
  thumbnailUrl: string
  price: number
  originalPrice: number | null
  quantity: number
  maxStock: number
  selectedColor?: string
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'

export type PaymentMethod = 'credit-card' | 'bank-transfer' | 'cash-on-delivery'

export interface OrderItem {
  productId: string
  slug: string
  name: string
  brandName: string
  thumbnailUrl: string
  unitPrice: number
  quantity: number
  lineTotal: number
}

export interface Order {
  id: string
  orderNumber: string
  userId: string
  items: OrderItem[]
  shippingAddress: Address
  paymentMethod: PaymentMethod
  status: OrderStatus
  subtotal: number
  discountTotal: number
  shippingFee: number
  totalAmount: number
  note?: string
  createdAt: string
  updatedAt: string
}

export interface Review {
  id: string
  productId: string
  userId: string
  userName: string
  rating: number
  title: string
  comment: string
  isVerifiedPurchase: boolean
  createdAt: string
}
