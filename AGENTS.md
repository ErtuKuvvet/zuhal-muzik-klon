# AGENTS.md — Proje Geliştirme Kuralları

Bu dosya, **zuhal-muzik-klon** projesinde yapılacak tüm geliştirme adımlarında uyulması zorunlu teknik, mimari, tasarım ve güvenlik kurallarını tanımlar.

## 1. Teknoloji Yığını

- **Framework:** Nuxt 3 (`^3.15.0` — Nuxt 4 kullanılmaz)
- **UI Kütüphanesi:** Vue 3 (`<script setup lang="ts">` zorunludur; Options API yasaktır)
- **Tip Sistemi:** TypeScript (`strict: true`, açık `any` kullanımı yasaktır)
- **Durum Yönetimi:** Pinia (`@pinia/nuxt`)
- **Stil:** Tailwind CSS (`@nuxtjs/tailwindcss`)
- **Yerel API:** Express (`server-api/index.js` — `json-server` yasaktır; yerel JSON veri dosyalarından servis verir)
- **Modül Yapısı:** CommonJS / ESM çakışmasını önlemek amacıyla `package.json` içinde `"type": "module"` tanımlanmaz. Express API dosyaları (`server-api/`) CommonJS, Nuxt 3 uygulama ve yapılandırma dosyaları standart Nuxt/ESM yapısında yazılır.
- **Kimlik Doğrulama & Veritabanı:** Firebase (Authentication + Cloud Firestore)

## 2. Atomic Design ve Yukarı Yönlü Bağımlılık Kuralı

Bileşenler yalnızca kendi alt katmanlarını import edebilir; yukarı yönlü bağımlılık yasaktır.

- `components/atoms/` (**min 15**): Temel yapı taşlarıdır (buton, etiket, rozet, ikon, input vb.). Pinia store, composable veya API çağrısı içermez; `molecule` veya `organism` import etmez.
- `components/molecules/` (**min 12**): Atom'ların birleşimidir. Yalnızca `props` ve `emit` ile haberleşir; store'a doğrudan erişmez; `organism` import etmez.
- `components/organisms/` (**min 8**): Bağımsız arayüz bölümleridir (header, footer, ürün kartı ızgarası, filtre paneli, sepet özeti vb.). Store ve composable kullanabilir.
- `layouts/` (**min 4:** `default`, `auth`, `checkout`, `account`): Veri çekmez; yalnızca yerleşim ve `<slot />` barındırır.
- `pages/` (**min 15**): `useAsyncData` / `useFetch` ile veri çeker ve organism bileşenlerini birleştirerek tam sayfa deneyimini kurar.

## 3. Minimum Proje Kapsam Gereksinimleri

- **Pinia Store (min 5):** `auth`, `cart`, `favorites`, `catalog`, `ui`
- **Composable (min 6):** `useAuth`, `useCart`, `useProducts`, `useDebounce`, `useFormValidation`, `useToast`
- **Middleware (min 3):** `auth`, `guest`, `cart-not-empty`
- **Dinamik / İç İçe Rota:** En az 4 dinamik veya iç içe rota
- **Express GET Endpoint (min 12):** Yerel JSON verisi sunan en az 12 `GET` ucu; en az 2 uçta filtreleme, sıralama ve sayfalama desteği zorunludur.
- **Veri Hacmi:** 100+ ürün, 10+ kategori, 8+ marka
- **Firebase Koleksiyonları (min 4):** `users`, `carts`, `orders`, `favorites`, `addresses`, `reviews`
- **TypeScript Arayüzleri:** En az 12 arayüz/tip (`types/` altında açık `any` olmadan)
- **Form Doğrulamaları (min 4):** Giriş, kayıt, adres ve ödeme formları
- **Responsive Tasarım:** En az 3 kırılım noktası (mobil, tablet, masaüstü)

## 4. Render Stratejisi (`routeRules`)

Her sayfa türü `nuxt.config.ts` içindeki `routeRules` ile uygun render modunda çalıştırılır:

- **SSR (min 6):**
  - `/`
  - `/category/**`
  - `/subcategory/**`
  - `/product/**`
  - `/search`
  - `/brand/**`
  - `/campaigns`
- **SSG / Prerender (min 4):**
  - `/about`
  - `/faq`
  - `/contact`
  - `/privacy`
  - `/returns`
  - `/terms`
- **CSR / `ssr: false` (min 2):**
  - `/cart`
  - `/checkout`
  - `/order-success`
  - `/account/**`
  - `/login`
  - `/register`
  - `/forgot-password`

## 5. SEO, Durum Yönetimi ve Kalite Standartları

- Herkese açık tüm sayfalarda `useSeoMeta` veya `useHead` ile başlık ve meta açıklamaları tanımlanır.
- Veri çeken tüm sayfa ve bileşenlerde **loading**, **empty** ve **error** durumları eksiksiz gösterilir.
- Tarayıcı konsolunda hata veya uyarı bırakılmaz; hydration uyumsuzluğu oluşmamasına dikkat edilir.
- Tüm bileşenlerde ve composable'larda strict TypeScript kuralları korunur.

## 6. Görsel Tasarım Sistemi (Referans: zuhalmuzik.com)

- **Renk Paleti:**
  - Ana zemin: `#FFFFFF`
  - İkincil bölüm zemini (`surface`): `#F5F5F5`
  - Header üst şerit, siyah kategori çubuğu, ana aksiyon butonları, footer (`primary`): `#111111`
  - Vurgu sarısı — rozetler ve kampanya kutuları (`accent`): `#FFD400`
  - İndirim fiyatı ve marka adı (`danger`): `#D92027`
  - Eski (üstü çizili) fiyat: `#888888`
  - Kenarlık (`border`): `#E5E5E5`
- **Header Yapısı (3 Katlı):**
  1. Üst bilgi şeridi (siyah `#111111`)
  2. Orta katman: özgün logo + hızlı bağlantılar + arama kutusu + kullanıcı/favori/sepet ikonları
  3. 12 bağlantılı siyah kategori navigasyon çubuğu (`#111111`)
- **Kategori ve Ürün Listeleme:**
  - Ana kategori sayfası: vitrin alanı + alt kategori kartları
  - Alt kategori sayfası: masaüstünde yatay filtre çubuğu + 5'li ürün grid'i; mobilde çekmece (drawer) filtre paneli
- **Mini Sepet:**
  - Masaüstünde dropdown mini sepet
  - Mobilde sağdan/alttan açılan drawer sepet paneli

## 7. Güvenlik, Gizlilik ve Telif Hakları

- Gerçek logo, ürün fotoğrafı, marka metni ve canlı API scraping kesinlikle yasaktır.
- Tüm görseller ve ikonlar özgün SVG, yer tutucu (placeholder) ve kurgusal/örnek verilerle oluşturulur.
- Gizli anahtarlar, API key'ler ve kimlik bilgileri git deposuna, kaynak koda veya sohbete yazılmaz; yalnızca `.env` ve Nuxt `runtimeConfig` üzerinden yönetilir.
- `.env` dosyaları `.gitignore` ile hariç tutulur; repoda yalnızca boş şablon olarak `.env.example` bulunur.
