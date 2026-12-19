import type { OrderStatus } from '~/types'

const tryFormatter = new Intl.NumberFormat('tr-TR', {
  style: 'currency',
  currency: 'TRY',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2
})

const trDateFormatter = new Intl.DateTimeFormat('tr-TR', {
  day: '2-digit',
  month: 'long',
  year: 'numeric'
})

const trDateTimeFormatter = new Intl.DateTimeFormat('tr-TR', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit'
})

export function formatPrice(amount: number): string {
  return tryFormatter.format(amount)
}

export function formatDiscount(percent: number): string {
  if (!Number.isFinite(percent) || percent <= 0) {
    return ''
  }
  return `%${Math.round(percent)}`
}

export function formatDate(isoDate: string, includeTime = false): string {
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) {
    return isoDate
  }
  return includeTime ? trDateTimeFormatter.format(date) : trDateFormatter.format(date)
}

export function truncateText(text: string, maxLength = 80): string {
  if (text.length <= maxLength) {
    return text
  }
  return `${text.slice(0, Math.max(0, maxLength - 3)).trimEnd()}...`
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: 'Onay Bekliyor',
  confirmed: 'Onaylandı',
  preparing: 'Hazırlanıyor',
  shipped: 'Kargoya Verildi',
  delivered: 'Teslim Edildi',
  cancelled: 'İptal Edildi'
}

export function getOrderStatusLabel(status: OrderStatus): string {
  return ORDER_STATUS_LABELS[status]
}
