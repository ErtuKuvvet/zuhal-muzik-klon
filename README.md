# Akor Müzik — Eğitim Amaçlı E-Ticaret Demo Projesi

Nuxt 3 ve Vue 3 ile hazırlanmış, müzik enstrümanları ve ekipmanları için örnek bir e-ticaret arayüzü. Ürün kataloğu, Express API, Firebase bağlantı noktaları, sepet/ödeme akışı ve kullanıcı hesabı ekranlarını içerir.

## Hedef site ve kullanım notu

Proje konusu olarak Zuhal Müzik'in geniş enstrüman ve ses ekipmanı kataloğu ile kategori, kampanya ve alışveriş akışlarından esinlenen bir müzik mağazası seçilmiştir. Amaç, katalog, arama, ürün ayrıntısı, sepet ve hesap deneyimlerini farklı render stratejileriyle uygulamalı göstermektir.

Bu çalışma bağımsız ve eğitim amaçlı bir demodur; Zuhal Müzik ile bağlantılı veya onun tarafından onaylanmış değildir. Zuhal Müzik'e ait logo, fotoğraf, metin veya başka telifli varlıklar kopyalanmamıştır. Arayüzde özgün **AKOR MÜZİK** kimliği, yerel özgün SVG illüstrasyonları ve örnek katalog verileri kullanılır. Ürün/marka kayıtları demo verisidir.

## Teknoloji

- Nuxt 3, Vue 3 ve `<script setup lang="ts">`
- TypeScript strict, Tailwind CSS
- Pinia durum yönetimi
- CommonJS Express yerel API
- Firebase Authentication ve Cloud Firestore bağlantıları

## Kurulum ve çalıştırma

Komutları depo kök dizininde çalıştırın. `server-api/` için ayrı bir `npm install` gerekmez; Express ve CORS bağımlılıkları kök `package.json` içindedir.

```powershell
npm install
Copy-Item .env.example .env
```

`.env` dosyasındaki Firebase değerlerini kendi Firebase projenizle yapılandırın. Firebase kullanmayacaksanız boş değerlerle katalog arayüzünü çalıştırabilirsiniz; kimlik doğrulama ve kullanıcıya özel Firestore işlemleri etkin olmaz. `.env` dosyasını depoya eklemeyin.

İki ayrı terminal açın:

```powershell
# Terminal 1 — Yerel Express API
npm run api
```

```powershell
# Terminal 2 — Nuxt geliştirme sunucusu
npm run dev
```

Varsayılan web adresi `http://localhost:3000`, API adresi `http://localhost:3001` olur. API adresi `NUXT_PUBLIC_API_BASE_URL`, API portu ise opsiyonel `API_PORT` ile değiştirilebilir.

Üretim Node sunucusu oluşturup önizlemek için:

```powershell
npx nuxt build
npx nuxt preview
```

Statik çıktı üretmek için yerel API çalışırken:

```powershell
npx nuxt generate
```

Statik dosyalar `.output/public/` altına yazılır ve bir statik web sunucusunda yayımlanabilir. Query parametreli `/campaigns?...` ve `/search?...` URL'leri crawler tarafından prerender edilmez; bu sayfaların filtreli SSR davranışı korunur. Statik dağıtımda SSR gerektiren sayfa/filtre deneyimleri için Node sunucusu veya uygun bir API/runtime gerekir.

## Sayfalar ve render kuralları

Aşağıdaki somut sayfa rotaları toplam **26** adettir. Dinamik rotalar `:slug` ile gösterilmiştir; `/account/**` kuralı hesap alt rotalarını kapsar.

| Render | Adet | Sayfalar |
|---|---:|---|
| SSR | 9 | `/`, `/category/:slug`, `/subcategory/:slug`, `/product/:slug`, `/search`, `/brand/:slug`, `/campaigns`, `/brands`, `/stores` |
| SSG / prerender | 6 | `/about`, `/faq`, `/contact`, `/privacy`, `/returns`, `/terms` |
| CSR (`ssr: false`) | 11 | `/cart`, `/checkout`, `/order-success`, `/login`, `/register`, `/forgot-password`, `/account`, `/account/addresses`, `/account/favorites`, `/account/orders`, `/account/reviews` |

Render ayarlarının kaynağı `nuxt.config.ts` içindeki `routeRules` bölümüdür. Hata ekranı `error.vue` ile sağlanır; ayrı bir sayfa rotası olarak 26 sayfa sayısına dahil değildir.

## Proje yapısı

```text
.
├── app.vue
├── assets/css/main.css
├── components/
│   ├── atoms/                 # 16 temel UI bileşeni
│   ├── auth/AuthForms.vue     # Giriş ve üyelik formları
│   ├── molecules/            # 14 bileşik UI bileşeni
│   └── organisms/            # 13 sayfa bölümü / etkileşimli bileşen
├── composables/               # useAuth, useCart, useProducts vb.
├── layouts/                   # default, auth, checkout, account
├── middleware/                # auth, guest, cart-not-empty
├── pages/                     # 26 sayfa; account ve dinamik rotalar dahil
├── plugins/
│   ├── firebase.client.ts
│   └── normalize-payload.server.ts
├── public/images/             # Özgün SVG ve yerel demo görselleri
├── server-api/
│   ├── data/                  # Yerel JSON katalog verileri
│   ├── utils/queryHelpers.js
│   └── index.js               # Express GET API
├── stores/                    # auth, cart, catalog, favorites, ui
├── types/                     # api, catalog, ui, user tipleri
├── utils/                     # biçimlendirme ve sabitler
├── error.vue
├── firestore.rules
├── nuxt.config.ts
└── package.json
```

`plugins/normalize-payload.server.ts`, SSR hata payload'ındaki null-prototype kayıtları Nuxt payload serileştirilmeden önce normal nesnelere dönüştürür. Uygulama veya `node_modules` kodunu yamalamaz.

## Yerel demo verisi

Express API başlangıçta `server-api/data/` altındaki JSON dosyalarını okur. Mevcut veri miktarları:

| Veri | Kayıt |
|---|---:|
| Ürün | 120 |
| Kategori | 12 |
| Marka | 12 |
| Banner | 8 |
| Kampanya | 6 |
| Mağaza | 6 |

Veriler ve görseller yerel demo içeriğidir; canlı katalog veya Zuhal Müzik API'si kullanılmaz.

## Express API — 17 GET endpoint

Taban adresi varsayılan olarak `http://localhost:3001`'dir. Ürün listeleme, kategori ürünleri, marka ürünleri ve arama endpoint'leri filtreleme, sıralama ve sayfalama parametreleri destekler.

| Endpoint | Açıklama |
|---|---|
| `GET /api/health` | API durumu ve veri adetleri |
| `GET /api/products` | Filtrelenmiş/sıralanmış ürün sayfası |
| `GET /api/products/featured` | Öne çıkan, yeni veya çok satan ürünler |
| `GET /api/products/:idOrSlug` | Ürün ayrıntısı |
| `GET /api/products/:idOrSlug/related` | Benzer ve birlikte alınan ürünler |
| `GET /api/categories` | Kategoriler |
| `GET /api/categories/:slug` | Kategori ayrıntısı |
| `GET /api/categories/:slug/products` | Kategori ürünleri ve filtreleri |
| `GET /api/brands` | Markalar; isteğe bağlı öne çıkan filtresi |
| `GET /api/brands/:slug` | Marka ayrıntısı |
| `GET /api/brands/:slug/products` | Marka ürünleri ve filtreleri |
| `GET /api/campaigns` | Kampanyalar; isteğe bağlı aktif filtresi |
| `GET /api/campaigns/:slug` | Kampanya ve kampanya ürünleri |
| `GET /api/banners` | Banner'lar; isteğe bağlı yerleşim filtresi |
| `GET /api/search` | Ürün arama, filtreleme ve sayfalama |
| `GET /api/search/suggestions` | Ürün, marka ve kategori önerileri |
| `GET /api/stores` | Mağazalar; isteğe bağlı şehir filtresi |

API salt okunur JSON katalog sunar; uygulama API'sinde katalog yazma endpoint'i yoktur.

## Firebase / Firestore

`firestore.rules` ve kullanıcı verisi composable'ı aşağıdaki **6 koleksiyonu** kullanır:

| Koleksiyon | Kullanım |
|---|---|
| `users` | Kullanıcı profili |
| `carts` | Kullanıcı sepeti |
| `favorites` | Favori ürün kimlikleri |
| `addresses` | Teslimat adresleri |
| `orders` | Sipariş kayıtları |
| `reviews` | Ürün yorumları |

Firebase istemci yapılandırması `plugins/firebase.client.ts` tarafından `NUXT_PUBLIC_*` runtime config değerlerinden alınır. Firestore erişim kuralları kullanıcı sahipliğine göre sınırlandırılmıştır; yorumlar için okuma herkese açık, yazma işlemleri giriş yapmış kullanıcıya bağlıdır.

## Ortam değişkenleri

`.env.example`, `nuxt.config.ts` içindeki tüm 7 istemci runtime değişkenini içerir:

| Değişken | Kullanım |
|---|---|
| `NUXT_PUBLIC_API_BASE_URL` | Yerel Express API adresi |
| `NUXT_PUBLIC_FIREBASE_API_KEY` | Firebase web uygulaması API anahtarı |
| `NUXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Firebase Auth alan adı |
| `NUXT_PUBLIC_FIREBASE_PROJECT_ID` | Firebase proje kimliği |
| `NUXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Firebase Storage bucket |
| `NUXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Firebase mesajlaşma gönderici kimliği |
| `NUXT_PUBLIC_FIREBASE_APP_ID` | Firebase web uygulaması kimliği |

Örnek Firebase değerleri bilerek boştur. Gerçek anahtarları kaynak koda veya README'ye yazmayın.

## Bilinen eksikler ve sınırlamalar

- Ödeme formu yalnızca arayüz/demodur; gerçek ödeme sağlayıcısı, kart tahsilatı veya ödeme güvenliği entegrasyonu yoktur.
- Express API yerel JSON dosyalarını okur; veritabanı, kalıcı katalog güncellemesi, yönetim paneli veya katalog yazma endpoint'i bulunmaz.
- Üyelik, oturum ve kullanıcıya özel veriler için Firebase yapılandırması ve Firestore kurallarının ilgili Firebase projesine yayımlanması gerekir. Firebase ayarları boşken bu işlevler çalışmaz.
- Kayıt akışında e-posta adresi doğrulama e-postası gönderimi uygulanmamıştır.
- Sosyal giriş düğmeleri gerçek OAuth bağlantısı kurmaz; demo bilgilendirmesi gösterir.
- Ürün ve banner görselleri örnek içerik ve özgün yerel SVG'lerdir; gerçek mağaza envanteri, canlı fiyat/stok, kargo veya sipariş entegrasyonu yoktur.
- Statik `generate` çıktısında dinamik SSR ve query filtrelerini çalıştıracak bir sunucu bulunmaz; bu deneyimler için SSR runtime/API dağıtımı gerekir.
- Otomatik test paketi bu depoda tanımlı değildir; doğrulama için `npx nuxt prepare`, `npx vue-tsc --noEmit`, `npx nuxt build` ve `npx nuxt generate` komutları kullanılabilir.
