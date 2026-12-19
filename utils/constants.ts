import type { SortOption } from '~/types'

export interface NavLinkItem {
  label: string
  to: string
  highlight?: boolean
}

export interface CategoryNavLink {
  name: string
  slug: string
  to: string
}

export interface FooterColumn {
  title: string
  links: NavLinkItem[]
}

export interface ShippingOption {
  id: string
  label: string
  description: string
  fee: number
  freeThreshold: number
  estimatedDays: string
}

export interface SortSelectOption {
  value: SortOption
  label: string
}

export const HEADER_CATEGORY_LINKS: CategoryNavLink[] = [
  { name: 'Piyanolar', slug: 'piyanolar', to: '/category/piyanolar' },
  { name: 'Gitarlar', slug: 'gitarlar', to: '/category/gitarlar' },
  { name: 'Davul & Perküsyon', slug: 'davul-perkusyon', to: '/category/davul-perkusyon' },
  { name: 'Klavyeler', slug: 'klavyeler', to: '/category/klavyeler' },
  { name: 'Stüdyo & DJ', slug: 'studiyo-dj', to: '/category/studiyo-dj' },
  { name: 'Ses, Işık & Görüntü', slug: 'ses-isik-goruntu', to: '/category/ses-isik-goruntu' },
  { name: 'Efektler', slug: 'efektler', to: '/category/efektler' },
  { name: 'Amfiler', slug: 'amfiler', to: '/category/amfiler' },
  { name: 'Yaylılar', slug: 'yaylilar', to: '/category/yaylilar' },
  { name: 'Nefesliler', slug: 'nefesliler', to: '/category/nefesliler' },
  { name: 'Lifestyle', slug: 'lifestyle', to: '/category/lifestyle' },
  { name: 'Enstrüman Eğitimi', slug: 'enstruman-egitimi', to: '/category/enstruman-egitimi' }
]

export const TOP_BAR_LEFT_LINKS: NavLinkItem[] = [
  { label: 'Sipariş Takip', to: '/account/orders' },
  { label: 'Bakım ve Onarım', to: '/faq' }
]

export const TOP_BAR_RIGHT_LINKS: NavLinkItem[] = [
  { label: 'Mağazalar', to: '/contact' },
  { label: 'Kolay İade', to: '/returns' }
]

export const MIDDLE_HEADER_QUICK_LINKS: NavLinkItem[] = [
  { label: 'FIRSATLAR', to: '/search?discounted=true', highlight: true },
  { label: 'TÜM KAMPANYALAR', to: '/campaigns' },
  { label: 'EĞİTİM SETLERİ', to: '/category/enstruman-egitimi' },
  { label: 'MARKALAR', to: '/brand/akoron' }
]

export const FOOTER_COLUMNS: FooterColumn[] = [
  {
    title: 'Kurumsal',
    links: [
      { label: 'Hakkımızda', to: '/about' },
      { label: 'Mağazalar & İletişim', to: '/contact' },
      { label: 'Kampanyalar', to: '/campaigns' }
    ]
  },
  {
    title: 'Müşteri Hizmetleri',
    links: [
      { label: 'Sıkça Sorulan Sorular', to: '/faq' },
      { label: 'İade ve Değişim', to: '/returns' },
      { label: 'Sipariş Takibi', to: '/account/orders' }
    ]
  },
  {
    title: 'Yasal',
    links: [
      { label: 'Gizlilik Politikası', to: '/privacy' },
      { label: 'Kullanım Koşulları', to: '/terms' }
    ]
  }
]

export const SHIPPING_OPTIONS: ShippingOption[] = [
  {
    id: 'standard',
    label: 'Standart Kargo',
    description: 'Sigortalı ve özenli paketleme ile kapıya teslimat',
    fee: 99,
    freeThreshold: 3500,
    estimatedDays: '2-4 iş günü'
  },
  {
    id: 'express',
    label: 'Hızlı Kargo',
    description: 'Öncelikli hazırlık ve ertesi gün sevk',
    fee: 199,
    freeThreshold: 10000,
    estimatedDays: '1-2 iş günü'
  },
  {
    id: 'pickup',
    label: 'Mağazadan Teslim Al',
    description: 'Seçili mağazalardan ücretsiz teslimat',
    fee: 0,
    freeThreshold: 0,
    estimatedDays: 'Aynı gün hazır'
  }
]

export const SORT_OPTIONS: SortSelectOption[] = [
  { value: 'featured', label: 'Öne Çıkanlar' },
  { value: 'price-asc', label: 'Fiyat: Düşükten Yükseğe' },
  { value: 'price-desc', label: 'Fiyat: Yüksekten Düşüğe' },
  { value: 'newest', label: 'En Yeniler' },
  { value: 'rating-desc', label: 'En Çok Puan Alanlar' },
  { value: 'discount-desc', label: 'En Yüksek İndirim' }
]
