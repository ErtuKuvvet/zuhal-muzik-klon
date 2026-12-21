'use strict'

const fs = require('fs')
const path = require('path')

const ROOT_DIR = path.resolve(__dirname, '..')
const DATA_DIR = path.join(__dirname, 'data')
const PUBLIC_IMAGES_DIR = path.join(ROOT_DIR, 'public', 'images')

function createRng(seed) {
  let a = seed >>> 0
  return function next() {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const rng = createRng(20261219)

function randInt(min, max) {
  return Math.floor(rng() * (max - min + 1)) + min
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true })
}

function writeJson(fileName, data) {
  ensureDir(DATA_DIR)
  fs.writeFileSync(path.join(DATA_DIR, fileName), JSON.stringify(data, null, 2) + '\n', 'utf8')
}

function writeSvg(relativePath, content) {
  const fullPath = path.join(PUBLIC_IMAGES_DIR, relativePath)
  ensureDir(path.dirname(fullPath))
  fs.writeFileSync(fullPath, content.trim() + '\n', 'utf8')
}

// ---------------------------------------------------------------------------
// 1. Brands (12 fictional / copyright-free brands)
// ---------------------------------------------------------------------------
const BRAND_DEFS = [
  { name: 'Akoron', slug: 'akoron', country: 'Japonya', accent: '#111111', isFeatured: true, description: 'Piyano, klavye ve sahne sistemlerinde yüksek işçilik sunan köklü müzik teknolojisi markası.' },
  { name: 'Nordses', slug: 'nordses', country: 'İsveç', accent: '#D92027', isFeatured: true, description: 'Sahne piyanoları ve analog karakterli synthesizer tasarımlarıyla öne çıkan İskandinav üretici.' },
  { name: 'Veldora', slug: 'veldora', country: 'Almanya', accent: '#1F2937', isFeatured: true, description: 'Stüdyo monitörleri, mikrofonlar ve referans ekipmanlarda hassas mühendislik.' },
  { name: 'Tonera', slug: 'tonera', country: 'İtalya', accent: '#0F4C5C', isFeatured: true, description: 'Akustik ve klasik telli enstrümanlarda sıcak ton dengesiyle tanınan atölye.' },
  { name: 'Kadenza', slug: 'kadenza', country: 'ABD', accent: '#7C2D12', isFeatured: true, description: 'Elektro gitar, bas gitar ve lambalı amfi serileri üreten performans markası.' },
  { name: 'Ritmik', slug: 'ritmik', country: 'Türkiye', accent: '#D97706', isFeatured: true, description: 'Akustik davul, perküsyon ve başlangıç ritim setleri geliştiren yerli üretici.' },
  { name: 'Solara', slug: 'solara', country: 'İspanya', accent: '#9A3412', isFeatured: false, description: 'El işçiliği klasik ve flamenko gitarlarıyla bilinen akustik çalgı markası.' },
  { name: 'Harmonik', slug: 'harmonik', country: 'Çekya', accent: '#334155', isFeatured: true, description: 'Keman, viyola, çello ve nefesli orkestra enstrümanlarında dengeli ses üretimi.' },
  { name: 'Başkent Audio', slug: 'baskent-audio', country: 'Türkiye', accent: '#111111', isFeatured: true, description: 'Canlı sahne mikserleri, aktif hoparlör ve ışık çözümleri sunan ses markası.' },
  { name: 'SonataLab', slug: 'sonatalab', country: 'Fransa', accent: '#1D4ED8', isFeatured: false, description: 'Eğitim materyalleri, başlangıç setleri ve orkestra aksesuarları tasarlar.' },
  { name: 'EkoWave', slug: 'ekowave', country: 'İngiltere', accent: '#065F46', isFeatured: false, description: 'Gitar efekt pedalları, prosesörler ve modüler stüdyo işlemcileri üreticisi.' },
  { name: 'Modulus', slug: 'modulus', country: 'Kanada', accent: '#4C1D95', isFeatured: false, description: 'Modern DJ kontrolcüler, MIDI klavyeler ve hibrit müzik üretim araçları.' }
]

// ---------------------------------------------------------------------------
// 2. Categories (12 main categories, 3-4 subcategories each)
// ---------------------------------------------------------------------------
const CATEGORY_DEFS = [
  {
    name: 'Piyanolar',
    slug: 'piyanolar',
    description: 'Başlangıçtan konser sahnesine akustik, dijital, kuyruklu ve sahne piyanoları.',
    primaryBrands: ['akoron', 'nordses', 'harmonik', 'sonatalab'],
    priceRange: [18500, 145000],
    subCategories: [
      { name: 'Dijital Piyanolar', slug: 'dijital-piyanolar', description: 'Ev ve stüdyo kullanımı için ağırlıklı tuşeli dijital piyanolar.' },
      { name: 'Akustik Piyanolar', slug: 'akustik-piyanolar', description: 'Zengin rezonanslı dikey akustik piyanolar.' },
      { name: 'Kuyruklu Piyanolar', slug: 'kuyruklu-piyanolar', description: 'Konser ve salon performansı için kuyruklu piyanolar.' },
      { name: 'Sahne Piyanoları', slug: 'sahne-piyanolari', description: 'Taşınabilir, canlı performans odaklı sahne piyanoları.' }
    ],
    productTemplates: [
      { prefix: 'Aura K88', sub: 'dijital-piyanolar', suffix: '88 Tuşlu Dijital Piyano' },
      { prefix: 'Velvet D40', sub: 'dijital-piyanolar', suffix: 'Ahşap Kabinli Dijital Piyano' },
      { prefix: 'Scala H2', sub: 'dijital-piyanolar', suffix: 'Kompakt Ev Tipi Dijital Piyano' },
      { prefix: 'Monolith U118', sub: 'akustik-piyanolar', suffix: 'Dikey Akustik Piyano' },
      { prefix: 'Nocturne U125', sub: 'akustik-piyanolar', suffix: 'Konservatuvar Tipi Akustik Piyano' },
      { prefix: 'Bosphorus M121', sub: 'akustik-piyanolar', suffix: 'Parlak Siyah Akustik Piyano' },
      { prefix: 'Grandis G165', sub: 'kuyruklu-piyanolar', suffix: 'Salon Kuyruklu Piyano' },
      { prefix: 'Sovereign G190', sub: 'kuyruklu-piyanolar', suffix: 'Konser Kuyruklu Piyano' },
      { prefix: 'StagePro S88', sub: 'sahne-piyanolari', suffix: 'Ağırlıklı Sahne Piyanosu' },
      { prefix: 'LiveKeys X73', sub: 'sahne-piyanolari', suffix: 'Taşınabilir Sahne Piyanosu' }
    ],
    specs: [
      ['Tuş Sayısı', '88 Çekiç Aksiyonlu'],
      ['Polifoni', '256 Nota'],
      ['Ses Motoru', 'Çok Katmanlı Örnekleme'],
      ['Pedal', '3 Pedal Ünitesi']
    ]
  },
  {
    name: 'Gitarlar',
    slug: 'gitarlar',
    description: 'Elektro, akustik, klasik ve bas gitarlarda her seviyeye uygun seçenekler.',
    primaryBrands: ['kadenza', 'solara', 'tonera', 'akoron'],
    priceRange: [4200, 68000],
    subCategories: [
      { name: 'Elektro Gitarlar', slug: 'elektro-gitarlar', description: 'Rock, blues ve metal tonları için elektro gitarlar.' },
      { name: 'Akustik Gitarlar', slug: 'akustik-gitarlar', description: 'Dreadnought ve auditorium gövdeli çelik telli akustik gitarlar.' },
      { name: 'Klasik Gitarlar', slug: 'klasik-gitarlar', description: 'Naylon telli öğrenci ve konser klasik gitarları.' },
      { name: 'Bas Gitarlar', slug: 'bas-gitarlar', description: '4 ve 5 telli aktif/pasif bas gitarlar.' }
    ],
    productTemplates: [
      { prefix: 'Strata V1', sub: 'elektro-gitarlar', suffix: 'SSS Elektro Gitar' },
      { prefix: 'Vanguard LP', sub: 'elektro-gitarlar', suffix: 'Çift Humbucker Elektro Gitar' },
      { prefix: 'Pulse TE', sub: 'elektro-gitarlar', suffix: 'Ash Gövde Elektro Gitar' },
      { prefix: 'Timber D20', sub: 'akustik-gitarlar', suffix: 'Ladin Üst Kapak Akustik Gitar' },
      { prefix: 'Canyon CE', sub: 'akustik-gitarlar', suffix: 'Elektro Akustik Gitar' },
      { prefix: 'Drift OM', sub: 'akustik-gitarlar', suffix: 'Maun Gövde Akustik Gitar' },
      { prefix: 'Alhambra S1', sub: 'klasik-gitarlar', suffix: '4/4 Öğrenci Klasik Gitar' },
      { prefix: 'Andaluz C5', sub: 'klasik-gitarlar', suffix: 'Sedir Kapak Klasik Gitar' },
      { prefix: 'Groove B4', sub: 'bas-gitarlar', suffix: '4 Telli Bas Gitar' },
      { prefix: 'SubTone B5', sub: 'bas-gitarlar', suffix: '5 Telli Aktif Bas Gitar' }
    ],
    specs: [
      ['Gövde Ağacı', 'Masif Kızılağaç / Ladin'],
      ['Klavye', 'Gülağacı / Akçaağaç'],
      ['Perde Sayısı', '22 Perde'],
      ['Tel Ölçüsü', 'Standart Fabrika Seti']
    ]
  },
  {
    name: 'Davul & Perküsyon',
    slug: 'davul-perkusyon',
    description: 'Akustik davul setleri, elektronik davullar, ziller ve el perküsyonları.',
    primaryBrands: ['ritmik', 'akoron', 'baskent-audio', 'tonera'],
    priceRange: [2400, 74000],
    subCategories: [
      { name: 'Akustik Davullar', slug: 'akustik-davullar', description: 'Huş ve akçaağaç kabuklu akustik davul setleri.' },
      { name: 'Dijital Davullar', slug: 'dijital-davullar', description: 'Sessiz çalışma için mesh derili elektronik davullar.' },
      { name: 'Ziller', slug: 'ziller', description: 'B20 bronz alaşımlı crash, ride ve hi-hat zilleri.' },
      { name: 'Perküsyon', slug: 'perkusyon', description: 'Cajon, djembe, bongo ve ritim enstrümanları.' }
    ],
    productTemplates: [
      { prefix: 'Impact M5', sub: 'akustik-davullar', suffix: '5 Parça Akustik Davul Seti' },
      { prefix: 'Thunder Birch', sub: 'akustik-davullar', suffix: 'Huş Gövde Davul Seti' },
      { prefix: 'ClubKit J4', sub: 'akustik-davullar', suffix: 'Kompakt Caz Davul Seti' },
      { prefix: 'MeshPro E7', sub: 'dijital-davullar', suffix: 'Mesh Derili Elektronik Davul' },
      { prefix: 'SilentBeat E3', sub: 'dijital-davullar', suffix: 'Başlangıç Dijital Davul Seti' },
      { prefix: 'BronzeX 16', sub: 'ziller', suffix: '16 İnç Crash Zili' },
      { prefix: 'Horizon 20', sub: 'ziller', suffix: '20 İnç Ride Zili' },
      { prefix: 'SnapHat 14', sub: 'ziller', suffix: '14 İnç Hi-Hat Zil Seti' },
      { prefix: 'WoodBox CJ1', sub: 'perkusyon', suffix: 'Huş Gövde Akustik Cajon' },
      { prefix: 'Samba D12', sub: 'perkusyon', suffix: '12 İnç El Yapımı Djembe' }
    ],
    specs: [
      ['Gövde Malzemesi', '7 Katmanlı Huş / Bronz'],
      ['Donanım', 'Krom Kaplama Çelik'],
      ['Set İçeriği', 'Stand ve Aksesuar Uyumlu'],
      ['Kullanım', 'Stüdyo ve Canlı Sahne']
    ]
  },
  {
    name: 'Klavyeler',
    slug: 'klavyeler',
    description: 'Synthesizer, MIDI kontrolcü ve aranjör orglarla sınırsız ses tasarımı.',
    primaryBrands: ['nordses', 'modulus', 'akoron', 'ekowave'],
    priceRange: [3800, 82000],
    subCategories: [
      { name: 'Synthesizerlar', slug: 'synthesizerlar', description: 'Analog ve hibrit polifonik synthesizer modelleri.' },
      { name: 'MIDI Klavyeler', slug: 'midi-klavyeler', description: 'DAW kontrolü için pad ve knob destekli MIDI klavyeler.' },
      { name: 'Orglar', slug: 'orglar', description: 'Ritim eşlikli eğitim ve sahne orgları.' }
    ],
    productTemplates: [
      { prefix: 'WaveLead A4', sub: 'synthesizerlar', suffix: '4 Sesli Analog Synthesizer' },
      { prefix: 'Nebula Poly8', sub: 'synthesizerlar', suffix: '8 Sesli Polifonik Synthesizer' },
      { prefix: 'ArpCore M37', sub: 'synthesizerlar', suffix: '37 Tuşlu Hibrit Synthesizer' },
      { prefix: 'GridKey 49', sub: 'midi-klavyeler', suffix: '49 Tuşlu USB MIDI Klavye' },
      { prefix: 'PadMaster 61', sub: 'midi-klavyeler', suffix: '61 Tuşlu DAW MIDI Kontrolcü' },
      { prefix: 'PocketKey 25', sub: 'midi-klavyeler', suffix: '25 Tuşlu Taşınabilir MIDI Klavye' },
      { prefix: 'StudioKeys 32', sub: 'midi-klavyeler', suffix: '32 Mini Tuşlu MIDI Klavye' },
      { prefix: 'RhythmArr K61', sub: 'orglar', suffix: '61 Tuşlu Aranjör Org' },
      { prefix: 'MelodyStart 54', sub: 'orglar', suffix: '54 Tuşlu Eğitim Orgu' },
      { prefix: 'StageDraw D2', sub: 'orglar', suffix: 'Çift Kademeli Sahne Orgu' }
    ],
    specs: [
      ['Tuş Tipi', 'Hıza Duyarlı Yarı Ağırlıklı'],
      ['Bağlantı', 'USB-C / MIDI In-Out'],
      ['Kontroller', 'Pitch Bend ve Modülasyon'],
      ['Güç', 'Adaptör veya USB Besleme']
    ]
  },
  {
    name: 'Stüdyo & DJ',
    slug: 'studiyo-dj',
    description: 'Ses kartları, referans monitörleri, mikrofonlar ve DJ kontrolcüler.',
    primaryBrands: ['veldora', 'modulus', 'baskent-audio', 'akoron'],
    priceRange: [2900, 48000],
    subCategories: [
      { name: 'Ses Kartları', slug: 'ses-kartlari', description: 'Düşük gecikmeli USB-C stüdyo ses arayüzleri.' },
      { name: 'Stüdyo Monitörleri', slug: 'studyo-monitorleri', description: 'Miks ve mastering için düz frekanslı monitörler.' },
      { name: 'Mikrofonlar', slug: 'mikrofonlar', description: 'Kondansatör ve dinamik kayıt mikrofonları.' },
      { name: 'DJ Kontrolcüler', slug: 'dj-kontrolculer', description: '2 ve 4 kanallı performans DJ kontrol cihazları.' }
    ],
    productTemplates: [
      { prefix: 'ClearPath 2i2', sub: 'ses-kartlari', suffix: '2x2 USB-C Ses Kartı' },
      { prefix: 'ProPreamp 4i4', sub: 'ses-kartlari', suffix: '4 Kanal Stüdyo Ses Kartı' },
      { prefix: 'RackLine 8i', sub: 'ses-kartlari', suffix: '8 Girişli Rack Ses Arayüzü' },
      { prefix: 'FlatField 5', sub: 'studyo-monitorleri', suffix: '5 İnç Aktif Stüdyo Monitörü' },
      { prefix: 'FlatField 8', sub: 'studyo-monitorleri', suffix: '8 İnç Referans Monitörü' },
      { prefix: 'NearMix 6', sub: 'studyo-monitorleri', suffix: '6.5 İnç Çift Monitör Seti' },
      { prefix: 'VocalCap C1', sub: 'mikrofonlar', suffix: 'Büyük Diyafram Kondansatör Mikrofon' },
      { prefix: 'BroadCast D7', sub: 'mikrofonlar', suffix: 'Dinamik Yayın Mikrofonu' },
      { prefix: 'MixDeck 200', sub: 'dj-kontrolculer', suffix: '2 Kanallı DJ Kontrolcü' },
      { prefix: 'ClubDeck 400', sub: 'dj-kontrolculer', suffix: '4 Kanallı Performans DJ Deck' }
    ],
    specs: [
      ['Çözünürlük', '24-Bit / 192 kHz'],
      ['Frekans Aralığı', '20 Hz - 20 kHz'],
      ['Bağlantı Tipi', 'XLR / TRS / USB-C'],
      ['Kasa', 'Alüminyum / Kompozit']
    ]
  },
  {
    name: 'Ses, Işık & Görüntü',
    slug: 'ses-isik-goruntu',
    description: 'Canlı sahne ve organizasyonlar için mikser, hoparlör, ışık ve kulaklıklar.',
    primaryBrands: ['baskent-audio', 'veldora', 'modulus', 'ritmik'],
    priceRange: [1800, 62000],
    subCategories: [
      { name: 'Mikserler', slug: 'mikserler', description: 'Analog ve dijital canlı sahne miks konsolları.' },
      { name: 'Aktif Hoparlörler', slug: 'aktif-hoparlorler', description: 'Yüksek SPL değerine sahip taşınabilir PA hoparlörleri.' },
      { name: 'Sahne Işıkları', slug: 'sahne-isiklari', description: 'LED par, moving head ve DMX ışık sistemleri.' },
      { name: 'Kulaklıklar', slug: 'kulakliklar', description: 'Kapalı ve açık arkalı referans/DJ kulaklıkları.' }
    ],
    productTemplates: [
      { prefix: 'LiveDesk 12', sub: 'mikserler', suffix: '12 Kanallı Analog Mikser' },
      { prefix: 'DigiConsole 16', sub: 'mikserler', suffix: '16 Kanallı Dijital Mikser' },
      { prefix: 'CompactMix 6', sub: 'mikserler', suffix: '6 Kanallı Efektli Mikser' },
      { prefix: 'StageBoom 12', sub: 'aktif-hoparlorler', suffix: '12 İnç 1000W Aktif Hoparlör' },
      { prefix: 'StageBoom 15', sub: 'aktif-hoparlorler', suffix: '15 İnç Aktif PA Hoparlör' },
      { prefix: 'SubBass 18A', sub: 'aktif-hoparlorler', suffix: '18 İnç Aktif Subwoofer' },
      { prefix: 'BeamLed P18', sub: 'sahne-isiklari', suffix: 'RGBWA LED Par Sahne Işığı' },
      { prefix: 'MotionSpot M60', sub: 'sahne-isiklari', suffix: 'DMX Moving Head Işık' },
      { prefix: 'RefCan H40', sub: 'kulakliklar', suffix: 'Kapalı Arkalı Stüdyo Kulaklığı' },
      { prefix: 'StageEar DJ8', sub: 'kulakliklar', suffix: 'Profesyonel DJ Kulaklığı' }
    ],
    specs: [
      ['Güç Kapasitesi', 'Yüksek Verimli Sınıf D'],
      ['Frekans Tepkisi', '45 Hz - 20 kHz'],
      ['Giriş / Çıkış', 'Balanslı XLR / Combo Jack'],
      ['Montaj', 'Sehpa ve Truss Uyumlu']
    ]
  },
  {
    name: 'Efektler',
    slug: 'efektler',
    description: 'Analog gitar pedalları, modülasyon üniteleri ve dijital multi-efekt prosesörler.',
    primaryBrands: ['ekowave', 'kadenza', 'nordses', 'modulus'],
    priceRange: [1950, 29500],
    subCategories: [
      { name: 'Overdrive & Distortion', slug: 'overdrive-distortion', description: 'Sıcak lambalı sürüş ve yüksek kazançlı drive pedalları.' },
      { name: 'Delay & Reverb', slug: 'delay-reverb', description: 'Ambiyans, shimmer ve analog yankı pedalları.' },
      { name: 'Prosesörler', slug: 'prosesorler', description: 'Amfi modellemeli sahne multi-efekt prosesörleri.' }
    ],
    productTemplates: [
      { prefix: 'TubeDrive OD1', sub: 'overdrive-distortion', suffix: 'Analog Overdrive Pedalı' },
      { prefix: 'IronGrit DS', sub: 'overdrive-distortion', suffix: 'High-Gain Distortion Pedalı' },
      { prefix: 'VelvetFuzz F9', sub: 'overdrive-distortion', suffix: 'Vintage Fuzz Efekt Pedalı' },
      { prefix: 'BoostCore B2', sub: 'overdrive-distortion', suffix: 'Temiz Sinyal Boost Pedalı' },
      { prefix: 'EchoTape DL', sub: 'delay-reverb', suffix: 'Analog Tape Delay Pedalı' },
      { prefix: 'SkyHall RV', sub: 'delay-reverb', suffix: 'Stereo Shimmer Reverb Pedalı' },
      { prefix: 'OrbitMod CH', sub: 'delay-reverb', suffix: 'Chorus & Modülasyon Pedalı' },
      { prefix: 'FloorRig X1', sub: 'prosesorler', suffix: 'Amfi Modellemeli Prosesör' },
      { prefix: 'TourBoard GT', sub: 'prosesorler', suffix: 'Çift DSP Multi-Efekt Prosesör' },
      { prefix: 'PocketRig M5', sub: 'prosesorler', suffix: 'Kompakt Gitar Prosesörü' }
    ],
    specs: [
      ['Devre Tipi', 'True Bypass'],
      ['Besleme', '9V DC Merkez Negatif'],
      ['Kasa', 'Döküm Metal Şasi'],
      ['Bağlantı', '6.3 mm Mono / Stereo']
    ]
  },
  {
    name: 'Amfiler',
    slug: 'amfiler',
    description: 'Ev çalışmasından büyük sahnelere elektro, bas ve akustik enstrüman amfileri.',
    primaryBrands: ['kadenza', 'ekowave', 'baskent-audio', 'akoron'],
    priceRange: [3200, 44000],
    subCategories: [
      { name: 'Elektro Gitar Amfileri', slug: 'elektro-gitar-amfileri', description: 'Lambalı, transistörlü ve dijital modellemeli kombo amfiler.' },
      { name: 'Bas Gitar Amfileri', slug: 'bas-gitar-amfileri', description: 'Tok alt frekanslı bas kombo amfileri.' },
      { name: 'Akustik Amfiler', slug: 'akustik-amfiler', description: 'Vokal girişli doğal tonlu akustik gitar amfileri.' }
    ],
    productTemplates: [
      { prefix: 'WarmTube 15', sub: 'elektro-gitar-amfileri', suffix: '15W Lambalı Kombo Amfi' },
      { prefix: 'WarmTube 40', sub: 'elektro-gitar-amfileri', suffix: '40W Çift Kanallı Lambalı Amfi' },
      { prefix: 'DeskAmp 10', sub: 'elektro-gitar-amfileri', suffix: '10W Pratik Gitar Amfisi' },
      { prefix: 'ModStack 50', sub: 'elektro-gitar-amfileri', suffix: '50W Dijital Modelleme Amfisi' },
      { prefix: 'LowEnd 30', sub: 'bas-gitar-amfileri', suffix: '30W Bas Pratik Amfisi' },
      { prefix: 'LowEnd 120', sub: 'bas-gitar-amfileri', suffix: '120W Sahne Bas Kombo Amfi' },
      { prefix: 'BassHead 250', sub: 'bas-gitar-amfileri', suffix: '250W Kompakt Bas Kafa Amfi' },
      { prefix: 'WoodVoice 40', sub: 'akustik-amfiler', suffix: '40W Akustik Gitar Amfisi' },
      { prefix: 'BuskerAc 60', sub: 'akustik-amfiler', suffix: '60W Şarjlı Akustik Amfi' },
      { prefix: 'StageAc 90', sub: 'akustik-amfiler', suffix: '90W Çift Kanallı Akustik Amfi' }
    ],
    specs: [
      ['Hoparlör', '10 / 12 İnç Özel Sürücü'],
      ['Kanallar', 'Clean / Drive / EQ'],
      ['Efekt', 'Dahili Reverb & Chorus'],
      ['Çıkış', 'Kulaklık ve Line Out']
    ]
  },
  {
    name: 'Yaylılar',
    slug: 'yaylilar',
    description: 'El işçiliği keman, viyola, çello ve yaylı enstrüman aksesuarları.',
    primaryBrands: ['harmonik', 'tonera', 'sonatalab', 'solara'],
    priceRange: [1200, 38000],
    subCategories: [
      { name: 'Kemanlar', slug: 'kemanlar', description: 'Öğrenci ve ileri seviye akustik/elektro kemanlar.' },
      { name: 'Viyolalar', slug: 'viyolalar', description: 'Sıcak orta frekanslı orkestra viyolaları.' },
      { name: 'Çellolar', slug: 'cellolar', description: 'Derin rezonanslı 4/4 ve öğrenci çellolar.' },
      { name: 'Yaylı Aksesuarları', slug: 'yayli-aksesuarlari', description: 'Arşe, reçine, yastık ve taşıma kutuları.' }
    ],
    productTemplates: [
      { prefix: 'Concertino V1', sub: 'kemanlar', suffix: '4/4 Öğrenci Keman Seti' },
      { prefix: 'StradiArt V4', sub: 'kemanlar', suffix: 'El Yapımı Masif Keman' },
      { prefix: 'SilentArc EV', sub: 'kemanlar', suffix: 'Elektro Keman Seti' },
      { prefix: 'AltoTone 15', sub: 'viyolalar', suffix: '15.5 İnç Orkestra Viyola' },
      { prefix: 'AltoTone 16', sub: 'viyolalar', suffix: '16 İnç Masif Viyola' },
      { prefix: 'CelloCore C2', sub: 'cellolar', suffix: '4/4 Öğrenci Çello Seti' },
      { prefix: 'MasterCello C7', sub: 'cellolar', suffix: 'Masif Ladin Konser Çello' },
      { prefix: 'CarbonBow B1', sub: 'yayli-aksesuarlari', suffix: 'Karbon Fiber Keman Arşesi' },
      { prefix: 'GoldRosin R3', sub: 'yayli-aksesuarlari', suffix: 'Doğal Çam Reçinesi Seti' },
      { prefix: 'HardShell K4', sub: 'yayli-aksesuarlari', suffix: 'Hafif Keman Taşıma Kutusu' }
    ],
    specs: [
      ['Üst Kapak', 'Masif Ladin Ağacı'],
      ['Arka & Yan', 'Akçaağaç'],
      ['Klavye', 'Abanoz'],
      ['Aksesuar', 'Kutu ve Arşe Seçenekli']
    ]
  },
  {
    name: 'Nefesliler',
    slug: 'nefesliler',
    description: 'Saksafon, yan flüt, klarnet ve trompetlerde hassas akort ve ergonomi.',
    primaryBrands: ['harmonik', 'tonera', 'sonatalab', 'akoron'],
    priceRange: [4800, 65000],
    subCategories: [
      { name: 'Saksafonlar', slug: 'saksafonlar', description: 'Alto ve tenor saksafon modelleri.' },
      { name: 'Yan Flütler', slug: 'yan-flutler', description: 'Gümüş kaplama kapalı/açık perde yan flütler.' },
      { name: 'Klarnetler', slug: 'klarnetler', description: 'Si bemol ve sol klarnet seçenekleri.' },
      { name: 'Trompetler', slug: 'trompetler', description: 'Bando, caz ve senfoni için trompetler.' }
    ],
    productTemplates: [
      { prefix: 'BrassJazz AS1', sub: 'saksafonlar', suffix: 'Alto Saksafon Gold Lake' },
      { prefix: 'NightTenor TS3', sub: 'saksafonlar', suffix: 'Tenor Saksafon Profesyonel' },
      { prefix: 'VintageAlto S5', sub: 'saksafonlar', suffix: 'Antik Bronz Alto Saksafon' },
      { prefix: 'SilverWind F2', sub: 'yan-flutler', suffix: 'Gümüş Kaplama Yan Flüt' },
      { prefix: 'OpenHole F5', sub: 'yan-flutler', suffix: 'Açık Perde Konser Flütü' },
      { prefix: 'Bosphorus K1', sub: 'klarnetler', suffix: 'Sol Klarnet Abanoz Görünümlü' },
      { prefix: 'Symphony Bb', sub: 'klarnetler', suffix: 'Si Bemol Öğrenci Klarnet' },
      { prefix: 'WoodReed K7', sub: 'klarnetler', suffix: 'Masif Ağaç Sol Klarnet' },
      { prefix: 'Fanfare TR1', sub: 'trompetler', suffix: 'Si Bemol Pirinç Trompet' },
      { prefix: 'LeadHorn TR4', sub: 'trompetler', suffix: 'Gümüş Kaplama Caz Trompet' }
    ],
    specs: [
      ['Gövde', 'Pirinç / Gümüş Kaplama / Ebonit'],
      ['Akort', 'Hassas Fabrika Ayarı'],
      ['Taşıma', 'Sert Çanta Dahil'],
      ['Bakım', 'Temizlik Bezi ve Yağ Seti']
    ]
  },
  {
    name: 'Lifestyle',
    slug: 'lifestyle',
    description: 'Müzikseverler için plak çalarlar, müzik kutuları ve tasarım hediyelikler.',
    primaryBrands: ['ritmik', 'tonera', 'sonatalab', 'ekowave'],
    priceRange: [490, 14500],
    subCategories: [
      { name: 'Müzik Kutuları', slug: 'muzik-kutulari', description: 'Dekoratif kurmalı ahşap müzik kutuları.' },
      { name: 'Plak Çalarlar', slug: 'plak-calarlar', description: 'Bluetooth destekli nostaljik pikaplar.' },
      { name: 'Hediyelik Ürünler', slug: 'hediyelik-urunler', description: 'Müzik temalı çanta, kupa ve dekoratif ürünler.' }
    ],
    productTemplates: [
      { prefix: 'RetroSpin P1', sub: 'plak-calarlar', suffix: 'Çanta Tipi Bluetooth Pikap' },
      { prefix: 'VinylCraft T5', sub: 'plak-calarlar', suffix: 'Ahşap Gövde Hi-Fi Pikap' },
      { prefix: 'DirectSpin D8', sub: 'plak-calarlar', suffix: 'USB Kayıtlı Plak Çalar' },
      { prefix: 'MelodyBox M1', sub: 'muzik-kutulari', suffix: 'Kurmalı Ahşap Müzik Kutusu' },
      { prefix: 'CarouselBox C2', sub: 'muzik-kutulari', suffix: 'Klasik Melodili Müzik Kutusu' },
      { prefix: 'NoteDesk N3', sub: 'muzik-kutulari', suffix: 'Mini Piyano Müzik Kutusu' },
      { prefix: 'StudioBag T1', sub: 'hediyelik-urunler', suffix: 'Nota Baskılı Kanvas Çanta' },
      { prefix: 'VinylMug K2', sub: 'hediyelik-urunler', suffix: 'Plak Tasarımlı Seramik Kupa' },
      { prefix: 'KeyWall G4', sub: 'hediyelik-urunler', suffix: 'Amfi Görünümlü Anahtarlık Askısı' },
      { prefix: 'MetronomeDec D1', sub: 'hediyelik-urunler', suffix: 'Dekoratif Piramit Metronom' }
    ],
    specs: [
      ['Materyal', 'Ahşap / Kanvas / Seramik'],
      ['Tasarım', 'Özgün Müzik Temalı'],
      ['Paketleme', 'Hediyelik Korumalı Kutu'],
      ['Garanti', '24 Ay']
    ]
  },
  {
    name: 'Enstrüman Eğitimi',
    slug: 'enstruman-egitimi',
    description: 'Metod kitapları, nota sehpaları ve başlangıç öğrenme paketleri.',
    primaryBrands: ['sonatalab', 'harmonik', 'ritmik', 'solara'],
    priceRange: [350, 12900],
    subCategories: [
      { name: 'Metod Kitapları', slug: 'metod-kitaplari', description: 'Kademeli Türkçe ve evrensel enstrüman eğitim kitapları.' },
      { name: 'Nota Sehpası Setleri', slug: 'nota-sehpasi-setleri', description: 'Katlanabilir metal ve orkestra nota sehpaları.' },
      { name: 'Başlangıç Paketleri', slug: 'baslangic-paketleri', description: 'İlk günden çalmaya hazır eksiksiz setler.' }
    ],
    productTemplates: [
      { prefix: 'PiyanoAdım 1', sub: 'metod-kitaplari', suffix: 'Temel Piyano Eğitim Kitabı' },
      { prefix: 'GitarAtölye 101', sub: 'metod-kitaplari', suffix: 'Akor ve Ritim Metod Kitabı' },
      { prefix: 'SolfejPlus 2', sub: 'metod-kitaplari', suffix: 'Teori ve Solfej Çalışma Kitabı' },
      { prefix: 'DavulRitim R1', sub: 'metod-kitaplari', suffix: 'Baget Kontrol ve Ritim Kitabı' },
      { prefix: 'StandFold S1', sub: 'nota-sehpasi-setleri', suffix: 'Katlanabilir Metal Nota Sehpası' },
      { prefix: 'OrkestraDesk S4', sub: 'nota-sehpasi-setleri', suffix: 'Ağır Gövde Nota Sehpası' },
      { prefix: 'LightClip L2', sub: 'nota-sehpasi-setleri', suffix: 'LED Nota Işığı ve Sehpa Seti' },
      { prefix: 'StartGuitar Pack', sub: 'baslangic-paketleri', suffix: 'Klasik Gitar Başlangıç Paketi' },
      { prefix: 'StartKeys Pack', sub: 'baslangic-paketleri', suffix: '61 Tuşlu Klavye Eğitim Seti' },
      { prefix: 'StartViolin Pack', sub: 'baslangic-paketleri', suffix: 'Keman ve Metod Başlangıç Seti' }
    ],
    specs: [
      ['Seviye', 'Başlangıç - Orta'],
      ['Dil / Format', 'Türkçe Destekli / Fiziksel'],
      ['İçerik', 'Eğitim Materyali Dahil'],
      ['Uygunluk', 'Okul ve Bireysel Çalışma']
    ]
  }
]

// ---------------------------------------------------------------------------
// 3. Original Vector Silhouettes for Products (copyright-free SVGs)
// ---------------------------------------------------------------------------
const COLOR_PALETTES = [
  { name: 'classic', primary: '#1A1A1A', secondary: '#FFD400', soft: '#F5F5F5' },
  { name: 'crimson', primary: '#222222', secondary: '#D92027', soft: '#FBF3F3' },
  { name: 'wood', primary: '#5C3A21', secondary: '#D4A373', soft: '#FAF6F0' },
  { name: 'slate', primary: '#334155', secondary: '#94A3B8', soft: '#F4F6F8' },
  { name: 'gold', primary: '#1F2937', secondary: '#EAB308', soft: '#FBF9EE' }
]

function getInstrumentSvgBody(categorySlug, p, s) {
  switch (categorySlug) {
    case 'piyanolar':
      return `
        <rect x="85" y="135" width="230" height="105" rx="8" fill="${p}" />
        <rect x="102" y="182" width="196" height="44" rx="2" fill="#FFFFFF" stroke="#CCCCCC" stroke-width="2" />
        ${[116,130,144,158,172,186,200,214,228,242,256,270,284].map(x => `<line x1="${x}" y1="182" x2="${x}" y2="226" stroke="#D1D5DB" stroke-width="1.5"/>`).join('')}
        ${[124,138,166,180,194,222,236,264,278].map(x => `<rect x="${x}" y="182" width="8" height="27" rx="1" fill="${p}"/>`).join('')}
        <rect x="104" y="240" width="18" height="62" rx="2" fill="${p}" />
        <rect x="278" y="240" width="18" height="62" rx="2" fill="${p}" />
        <rect x="165" y="286" width="70" height="10" rx="3" fill="${p}" />
        <rect x="180" y="288" width="6" height="14" rx="1" fill="${s}" />
        <rect x="197" y="288" width="6" height="14" rx="1" fill="${s}" />
        <rect x="214" y="288" width="6" height="14" rx="1" fill="${s}" />
        <rect x="135" y="148" width="130" height="22" rx="3" fill="${s}" opacity="0.9" />
      `
    case 'gitarlar':
      return `
        <g transform="rotate(-18 200 205)">
          <ellipse cx="200" cy="245" rx="58" ry="64" fill="${p}" />
          <ellipse cx="200" cy="182" rx="40" ry="38" fill="${p}" />
          <circle cx="200" cy="200" r="21" fill="${s}" />
          <circle cx="200" cy="200" r="16" fill="#FFFFFF" opacity="0.2" />
          <rect x="192" y="68" width="16" height="122" rx="3" fill="#2A2A2A" />
          <path d="M188 46 L212 46 L209 72 L191 72 Z" fill="${p}" />
          <rect x="180" y="252" width="40" height="10" rx="2" fill="${s}" />
          <line x1="196" y1="68" x2="196" y2="255" stroke="#E5E7EB" stroke-width="1"/>
          <line x1="200" y1="68" x2="200" y2="255" stroke="#E5E7EB" stroke-width="1"/>
          <line x1="204" y1="68" x2="204" y2="255" stroke="#E5E7EB" stroke-width="1"/>
        </g>
      `
    case 'davul-perkusyon':
      return `
        <circle cx="200" cy="222" r="68" fill="${p}" />
        <circle cx="200" cy="222" r="56" fill="#FFFFFF" stroke="${s}" stroke-width="6" />
        <circle cx="122" cy="168" r="32" fill="${p}" />
        <circle cx="122" cy="168" r="24" fill="#F8FAFC" />
        <circle cx="278" cy="168" r="32" fill="${p}" />
        <circle cx="278" cy="168" r="24" fill="#F8FAFC" />
        <line x1="92" y1="120" x2="92" y2="292" stroke="${p}" stroke-width="5"/>
        <ellipse cx="92" cy="120" rx="44" ry="8" fill="${s}" />
        <line x1="308" y1="108" x2="308" y2="292" stroke="${p}" stroke-width="5"/>
        <ellipse cx="308" cy="108" rx="48" ry="9" fill="${s}" />
      `
    case 'klavyeler':
      return `
        <rect x="64" y="156" width="272" height="92" rx="10" fill="${p}" />
        <rect x="82" y="168" width="90" height="22" rx="4" fill="${s}" />
        <circle cx="205" cy="179" r="7" fill="#FFFFFF" opacity="0.85" />
        <circle cx="228" cy="179" r="7" fill="#FFFFFF" opacity="0.85" />
        <circle cx="251" cy="179" r="7" fill="#FFFFFF" opacity="0.85" />
        <rect x="276" y="170" width="40" height="18" rx="3" fill="#FFFFFF" opacity="0.25" />
        <rect x="80" y="200" width="240" height="36" rx="2" fill="#FFFFFF" />
        ${[95,110,125,140,155,170,185,200,215,230,245,260,275,290,305].map(x => `<line x1="${x}" y1="200" x2="${x}" y2="236" stroke="#CBD5E1" stroke-width="1.5"/>`).join('')}
        ${[104,119,149,164,179,209,224,254,269,284].map(x => `<rect x="${x}" y="200" width="8" height="22" rx="1" fill="${p}"/>`).join('')}
      `
    case 'studiyo-dj':
      return `
        <rect x="70" y="138" width="260" height="130" rx="12" fill="${p}" />
        <circle cx="136" cy="204" r="40" fill="#FFFFFF" opacity="0.14" stroke="${s}" stroke-width="4" />
        <circle cx="136" cy="204" r="14" fill="${s}" />
        <circle cx="264" cy="204" r="40" fill="#FFFFFF" opacity="0.14" stroke="${s}" stroke-width="4" />
        <circle cx="264" cy="204" r="14" fill="${s}" />
        <rect x="190" y="158" width="20" height="82" rx="4" fill="#FFFFFF" opacity="0.18" />
        <rect x="194" y="182" width="12" height="16" rx="2" fill="${s}" />
        <rect x="184" y="246" width="32" height="8" rx="4" fill="${s}" />
      `
    case 'ses-isik-goruntu':
      return `
        <rect x="130" y="88" width="140" height="224" rx="14" fill="${p}" />
        <circle cx="200" cy="148" r="30" fill="#FFFFFF" opacity="0.14" stroke="${s}" stroke-width="4" />
        <circle cx="200" cy="148" r="11" fill="${s}" />
        <circle cx="200" cy="238" r="46" fill="#FFFFFF" opacity="0.12" stroke="#E5E7EB" stroke-width="3" />
        <circle cx="200" cy="238" r="18" fill="${s}" />
      `
    case 'efektler':
      return `
        <rect x="134" y="92" width="132" height="216" rx="14" fill="${p}" />
        <rect x="148" y="108" width="104" height="58" rx="8" fill="${s}" />
        <circle cx="170" cy="136" r="12" fill="${p}" />
        <circle cx="200" cy="136" r="12" fill="${p}" />
        <circle cx="230" cy="136" r="12" fill="${p}" />
        <circle cx="200" cy="186" r="6" fill="#D92027" />
        <rect x="156" y="220" width="88" height="68" rx="8" fill="#FFFFFF" opacity="0.14" />
        <circle cx="200" cy="254" r="14" fill="#E5E7EB" />
      `
    case 'amfiler':
      return `
        <rect x="92" y="114" width="216" height="176" rx="10" fill="${p}" />
        <rect x="108" y="130" width="184" height="34" rx="4" fill="${s}" />
        <circle cx="132" cy="147" r="7" fill="${p}" />
        <circle cx="154" cy="147" r="7" fill="${p}" />
        <circle cx="176" cy="147" r="7" fill="${p}" />
        <circle cx="198" cy="147" r="7" fill="${p}" />
        <rect x="108" y="176" width="184" height="98" rx="6" fill="#FFFFFF" opacity="0.12" />
        <circle cx="200" cy="225" r="36" fill="none" stroke="#FFFFFF" stroke-opacity="0.35" stroke-width="5" />
        <rect x="172" y="100" width="56" height="12" rx="6" fill="${p}" />
      `
    case 'yaylilar':
      return `
        <g transform="rotate(14 200 205)">
          <ellipse cx="200" cy="242" rx="46" ry="54" fill="${p}" />
          <ellipse cx="200" cy="176" rx="34" ry="36" fill="${p}" />
          <rect x="194" y="66" width="12" height="118" rx="3" fill="#1F2937" />
          <circle cx="200" cy="58" r="11" fill="${s}" />
          <rect x="180" y="236" width="40" height="6" rx="2" fill="${s}" />
          <path d="M174 212 Q182 226 174 240" stroke="#FFFFFF" stroke-width="2.5" fill="none" opacity="0.8"/>
          <path d="M226 212 Q218 226 226 240" stroke="#FFFFFF" stroke-width="2.5" fill="none" opacity="0.8"/>
        </g>
        <line x1="115" y1="296" x2="290" y2="112" stroke="${s}" stroke-width="4" stroke-linecap="round" />
      `
    case 'nefesliler':
      return `
        <path d="M165 82 L222 104 L182 238 C176 266 206 286 232 272 C252 260 256 232 252 204" fill="none" stroke="${s}" stroke-width="22" stroke-linecap="round" stroke-linejoin="round" />
        <ellipse cx="252" cy="198" rx="28" ry="12" fill="${s}" stroke="${p}" stroke-width="4" />
        <circle cx="198" cy="148" r="7" fill="${p}" />
        <circle cx="190" cy="172" r="7" fill="${p}" />
        <circle cx="182" cy="196" r="7" fill="${p}" />
        <circle cx="176" cy="220" r="7" fill="${p}" />
      `
    case 'lifestyle':
      return `
        <rect x="92" y="138" width="216" height="142" rx="14" fill="${p}" />
        <circle cx="182" cy="210" r="54" fill="#0A0A0A" stroke="${s}" stroke-width="4" />
        <circle cx="182" cy="210" r="22" fill="${s}" />
        <circle cx="182" cy="210" r="6" fill="${p}" />
        <line x1="258" y1="158" x2="226" y2="218" stroke="#E5E7EB" stroke-width="5" stroke-linecap="round" />
        <circle cx="260" cy="156" r="10" fill="${s}" />
      `
    default:
      // enstruman-egitimi
      return `
        <rect x="108" y="102" width="184" height="196" rx="10" fill="${p}" />
        <rect x="128" y="122" width="144" height="156" rx="6" fill="#FFFFFF" />
        <rect x="128" y="122" width="20" height="156" fill="${s}" />
        <line x1="162" y1="156" x2="254" y2="156" stroke="${p}" stroke-width="4" stroke-linecap="round"/>
        <line x1="162" y1="176" x2="240" y2="176" stroke="#9CA3AF" stroke-width="3" stroke-linecap="round"/>
        <line x1="162" y1="196" x2="250" y2="196" stroke="#9CA3AF" stroke-width="3" stroke-linecap="round"/>
        <circle cx="192" cy="238" r="10" fill="${s}" />
        <line x1="200" y1="238" x2="200" y2="210" stroke="${p}" stroke-width="4"/>
        <line x1="200" y1="210" x2="228" y2="202" stroke="${p}" stroke-width="5"/>
        <circle cx="220" cy="230" r="10" fill="${p}" />
        <line x1="228" y1="230" x2="228" y2="202" stroke="${p}" stroke-width="4"/>
      `
  }
}

function generateProductSvg(categorySlug, categoryName, variantIndex) {
  const pal = COLOR_PALETTES[variantIndex % COLOR_PALETTES.length]
  const body = getInstrumentSvgBody(categorySlug, pal.primary, pal.secondary)
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400" role="img" aria-label="${escapeXml(categoryName)}">
  <rect width="400" height="400" fill="#FFFFFF" />
  <circle cx="200" cy="200" r="146" fill="${pal.soft}" />
  ${body}
  <rect x="24" y="346" width="352" height="28" rx="14" fill="#F5F5F5" />
  <text x="200" y="365" font-family="Arial, Helvetica, sans-serif" font-size="13" font-weight="700" fill="#555555" text-anchor="middle" letter-spacing="0.8">${escapeXml(categoryName.toUpperCase())}</text>
</svg>`
}

function generateCategoryThumbSvg(categorySlug, categoryName, index) {
  const pal = COLOR_PALETTES[index % COLOR_PALETTES.length]
  const body = getInstrumentSvgBody(categorySlug, pal.primary, pal.secondary)
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 220" width="320" height="220" role="img" aria-label="${escapeXml(categoryName)}">
  <rect width="320" height="220" rx="12" fill="${pal.soft}" />
  <g transform="translate(56, 2) scale(0.52)">
    ${body}
  </g>
</svg>`
}

function generateCategoryBannerSvg(categorySlug, categoryName, description) {
  const body = getInstrumentSvgBody(categorySlug, '#FFFFFF', '#FFD400')
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 280" width="1200" height="280" role="img" aria-label="${escapeXml(categoryName)}">
  <defs>
    <linearGradient id="bg-${categorySlug}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#111111" />
      <stop offset="100%" stop-color="#27272A" />
    </linearGradient>
  </defs>
  <rect width="1200" height="280" fill="url(#bg-${categorySlug})" />
  <rect x="0" y="272" width="1200" height="8" fill="#FFD400" />
  <circle cx="990" cy="140" r="190" fill="#FFD400" opacity="0.10" />
  <g transform="translate(860, -10) scale(0.75)">
    ${body}
  </g>
  <text x="64" y="122" font-family="Arial, Helvetica, sans-serif" font-size="48" font-weight="800" fill="#FFFFFF">${escapeXml(categoryName)}</text>
  <text x="64" y="168" font-family="Arial, Helvetica, sans-serif" font-size="20" fill="#D4D4D8">${escapeXml(description.slice(0, 72))}</text>
  <rect x="64" y="196" width="120" height="6" rx="3" fill="#FFD400" />
</svg>`
}

function generateBrandBadgeSvg(brand) {
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 100" width="240" height="100" role="img" aria-label="${escapeXml(brand.name)}">
  <rect x="4" y="4" width="232" height="92" rx="10" fill="#FFFFFF" stroke="#E5E5E5" stroke-width="2" />
  <rect x="20" y="72" width="44" height="5" rx="2.5" fill="${brand.accent}" />
  <text x="120" y="52" font-family="Arial, Helvetica, sans-serif" font-size="24" font-weight="800" fill="#111111" text-anchor="middle" letter-spacing="1.2">${escapeXml(brand.name.toUpperCase())}</text>
  <text x="120" y="78" font-family="Arial, Helvetica, sans-serif" font-size="11" font-weight="600" fill="#888888" text-anchor="middle">${escapeXml(brand.country.toUpperCase())}</text>
</svg>`
}

function generateBannerSvg(banner, width, height) {
  const bg = banner.backgroundColor || '#111111'
  const accentColor = bg.toUpperCase() === '#FFD400' ? '#111111' : '#FFD400'
  const scale = (height / 360).toFixed(3)
  let instrument = `
    <g fill="none" stroke="#FFFFFF" stroke-width="8" opacity="0.76">
      <path d="M142 78 C96 78 70 115 77 151 C82 178 105 190 120 207 C138 228 142 267 142 288 L176 288 C176 267 180 228 198 207 C213 190 236 178 241 151 C248 115 222 78 176 78 Z" fill="${accentColor}" fill-opacity="0.52"/>
      <path d="M159 82 L159 26 L174 26 L174 82 M166 28 L166 278" stroke="#FFFFFF"/>
      <circle cx="166" cy="158" r="13" fill="#111111" stroke="#FFFFFF"/>
      <path d="M143 225 H189 M142 271 H190" stroke="#111111" stroke-width="10"/>
    </g>`

  if (banner.slug.includes('piyano') || banner.slug.includes('baslangic') || banner.slug.includes('sezon')) {
    instrument = `
      <g transform="translate(0 42)" opacity="0.82">
        <rect x="44" y="104" width="270" height="126" rx="12" fill="#111111" stroke="#FFFFFF" stroke-width="8"/>
        <rect x="62" y="126" width="234" height="84" rx="4" fill="#FFFFFF"/>
        <path d="M92 126 V177 H112 V126 M139 126 V177 H159 V126 M186 126 V177 H206 V126 M233 126 V177 H253 V126" fill="#111111"/>
        <path d="M54 238 H304 L326 260 H32 Z" fill="${accentColor}"/>
        <path d="M58 269 H83 M275 269 H300" stroke="#FFFFFF" stroke-width="12" stroke-linecap="round"/>
      </g>`
  } else if (banner.slug.includes('davul') || banner.slug.includes('firsatlar')) {
    instrument = `
      <g opacity="0.82" stroke="#FFFFFF" stroke-width="8">
        <ellipse cx="176" cy="178" rx="70" ry="58" fill="#111111"/>
        <ellipse cx="176" cy="178" rx="54" ry="43" fill="${accentColor}" fill-opacity="0.62"/>
        <path d="M106 178 H246 M176 120 V236" fill="none"/>
        <path d="M79 89 L132 104 M273 89 L220 104" stroke-width="13" stroke-linecap="round"/>
        <path d="M121 233 L103 295 M231 233 L249 295" fill="none" stroke-width="11"/>
        <circle cx="87" cy="154" r="29" fill="#111111"/>
        <circle cx="265" cy="154" r="29" fill="#111111"/>
      </g>`
  } else if (banner.slug.includes('studyo') || banner.slug.includes('garanti')) {
    instrument = `
      <g opacity="0.82">
        <rect x="54" y="78" width="216" height="198" rx="16" fill="#111111" stroke="#FFFFFF" stroke-width="8"/>
        <rect x="76" y="101" width="172" height="56" rx="8" fill="${accentColor}" fill-opacity="0.72"/>
        <circle cx="104" cy="196" r="20" fill="#F2C200"/>
        <circle cx="160" cy="196" r="20" fill="#FFFFFF"/>
        <circle cx="216" cy="196" r="20" fill="#C8102E"/>
        <path d="M91 240 H233" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round"/>
      </g>`
  }

  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="Dekoratif müzik temalı grafik">
  <defs>
    <linearGradient id="wash" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${bg}"/>
      <stop offset="1" stop-color="${accentColor}" stop-opacity="0.48"/>
    </linearGradient>
    <pattern id="grid" width="36" height="36" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.5" fill="#FFFFFF" opacity="0.16"/>
    </pattern>
  </defs>
  <rect width="${width}" height="${height}" fill="url(#wash)"/>
  <rect width="${width}" height="${height}" fill="url(#grid)"/>
  <circle cx="${Math.round(width * 0.82)}" cy="${Math.round(height * 0.48)}" r="${Math.round(height * 0.62)}" fill="${accentColor}" opacity="0.16"/>
  <circle cx="${Math.round(width * 0.94)}" cy="${Math.round(height * 0.2)}" r="${Math.round(height * 0.3)}" fill="#C8102E" opacity="0.24"/>
  <path d="M${Math.round(width * 0.55)} 0 C${Math.round(width * 0.68)} ${Math.round(height * 0.35)}, ${Math.round(width * 0.48)} ${Math.round(height * 0.68)}, ${Math.round(width * 0.72)} ${height} H${width} V0 Z" fill="#FFFFFF" opacity="0.055"/>
  <g transform="translate(${Math.round(width * 0.79)} ${Math.round(height * 0.5)}) scale(${scale}) translate(-166 -180)">
    ${instrument}
  </g>
</svg>`
}

function generateCampaignSvg(campaign, index) {
  const bgs = ['#111111', '#D92027', '#1F2937', '#0F4C5C', '#111111', '#334155']
  const bg = bgs[index % bgs.length]
  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 420" width="800" height="420" role="img" aria-label="${escapeXml(campaign.title)}">
  <rect width="800" height="420" rx="16" fill="${bg}" />
  <circle cx="690" cy="120" r="140" fill="#FFD400" opacity="0.22" />
  <rect x="48" y="48" width="200" height="36" rx="18" fill="#FFD400" />
  <text x="148" y="72" font-family="Arial, Helvetica, sans-serif" font-size="14" font-weight="800" fill="#111111" text-anchor="middle">${escapeXml(campaign.badgeText)}</text>
  <text x="48" y="168" font-family="Arial, Helvetica, sans-serif" font-size="40" font-weight="800" fill="#FFFFFF">${escapeXml(campaign.title)}</text>
  <text x="48" y="214" font-family="Arial, Helvetica, sans-serif" font-size="18" fill="#E5E7EB">${escapeXml(campaign.description.slice(0, 68))}</text>
  <text x="48" y="346" font-family="Arial, Helvetica, sans-serif" font-size="56" font-weight="900" fill="#FFD400">%${campaign.discountPercent}'e varan</text>
</svg>`
}

// ---------------------------------------------------------------------------
// 4. Build Normalized Entities
// ---------------------------------------------------------------------------
function main() {
  // Clean old generated assets only inside server-api/data and public/images
  const brands = BRAND_DEFS.map((b, i) => {
    const logoUrl = `/images/brands/${b.slug}.svg`
    writeSvg(`brands/${b.slug}.svg`, generateBrandBadgeSvg(b))
    return {
      id: `brand-${String(i + 1).padStart(2, '0')}`,
      name: b.name,
      slug: b.slug,
      logoUrl,
      description: b.description,
      country: b.country,
      productCount: 0,
      isFeatured: b.isFeatured
    }
  })

  const brandBySlug = new Map(brands.map((b) => [b.slug, b]))

  const categories = []
  const products = []
  let productSeq = 1

  CATEGORY_DEFS.forEach((catDef, catIndex) => {
    const catId = `cat-${String(catIndex + 1).padStart(2, '0')}`
    const catImageUrl = `/images/categories/${catDef.slug}.svg`
    const catBannerUrl = `/images/categories/${catDef.slug}-banner.svg`

    writeSvg(`categories/${catDef.slug}.svg`, generateCategoryThumbSvg(catDef.slug, catDef.name, catIndex))
    writeSvg(`categories/${catDef.slug}-banner.svg`, generateCategoryBannerSvg(catDef.slug, catDef.name, catDef.description))

    // Generate 5 crisp product SVG variations per category
    for (let v = 0; v < 5; v++) {
      writeSvg(`products/${catDef.slug}-v${v + 1}.svg`, generateProductSvg(catDef.slug, catDef.name, v))
    }

    const subCategories = catDef.subCategories.map((sub, subIdx) => ({
      id: `sub-${String(catIndex + 1).padStart(2, '0')}-${String(subIdx + 1).padStart(2, '0')}`,
      categoryId: catId,
      name: sub.name,
      slug: sub.slug,
      description: sub.description,
      imageUrl: `/images/products/${catDef.slug}-v${(subIdx % 5) + 1}.svg`,
      productCount: 0,
      order: subIdx + 1
    }))

    const subBySlug = new Map(subCategories.map((s) => [s.slug, s]))

    // 10 products per category = 120 total
    catDef.productTemplates.forEach((tpl, idx) => {
      const sub = subBySlug.get(tpl.sub)
      const brandSlug = catDef.primaryBrands[idx % catDef.primaryBrands.length]
      const brand = brandBySlug.get(brandSlug)

      const minP = catDef.priceRange[0]
      const maxP = catDef.priceRange[1]
      const rawBase = minP + ((maxP - minP) * ((idx + 1) / 11)) + randInt(-Math.floor(minP * 0.08), Math.floor(minP * 0.12))
      const roundedBase = Math.max(250, Math.round(rawBase / 50) * 50)

      const hasDiscount = idx % 2 === 0 || idx === 7
      const targetDiscount = hasDiscount ? [10, 12, 15, 18, 20, 25][randInt(0, 5)] : 0
      const price = hasDiscount
        ? Math.max(199, Math.round((roundedBase * (1 - targetDiscount / 100)) / 10) * 10)
        : roundedBase
      const originalPrice = hasDiscount ? roundedBase : null
      const discountPercent = originalPrice
        ? Math.round(((originalPrice - price) / originalPrice) * 100)
        : 0

      const stock = idx === 9 ? 0 : randInt(2, 28)
      const inStock = stock > 0
      const isNew = idx === 0 || idx === 3 || idx === 6
      const isBestSeller = idx === 1 || idx === 4 || idx === 8
      const isFeatured = idx === 0 || idx === 1 || idx === 5

      const badges = []
      if (isNew) badges.push('YENİ')
      if (isBestSeller) badges.push('ÇOK SATAN')
      if (discountPercent >= 10) badges.push(`%${discountPercent} İNDİRİM`)
      if (price >= 3500) badges.push('ÜCRETSİZ KARGO')

      const v1 = (idx % 5) + 1
      const v2 = ((idx + 1) % 5) + 1
      const v3 = ((idx + 2) % 5) + 1
      const thumb = `/images/products/${catDef.slug}-v${v1}.svg`
      const images = [
        thumb,
        `/images/products/${catDef.slug}-v${v2}.svg`,
        `/images/products/${catDef.slug}-v${v3}.svg`
      ]

      const slugBase = `${brand.slug}-${tpl.prefix.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`
      const productId = `prod-${String(productSeq).padStart(3, '0')}`
      const sku = `ZML-${catDef.slug.slice(0, 3).toUpperCase()}-${String(productSeq).padStart(4, '0')}`

      const day = String(randInt(1, 28)).padStart(2, '0')
      const month = String(randInt(1, 12)).padStart(2, '0')
      const createdAt = `2026-${month}-${day}T10:00:00.000Z`

      products.push({
        id: productId,
        sku,
        name: `${brand.name} ${tpl.prefix} ${tpl.suffix}`,
        slug: `${slugBase}-${String(productSeq).padStart(3, '0')}`,
        brandId: brand.id,
        brandName: brand.name,
        brandSlug: brand.slug,
        categoryId: catId,
        categorySlug: catDef.slug,
        subCategoryId: sub.id,
        subCategorySlug: sub.slug,
        price,
        originalPrice,
        discountPercent,
        currency: 'TRY',
        stock,
        inStock,
        rating: Number((3.8 + rng() * 1.2).toFixed(1)),
        reviewCount: randInt(4, 128),
        thumbnailUrl: thumb,
        images,
        shortDescription: `${brand.name} ${tpl.prefix}, ${sub.name.toLowerCase()} kategorisinde dengeli ton ve dayanıklı yapı sunar.`,
        description: `${brand.name} tarafından geliştirilen ${tpl.prefix} ${tpl.suffix}, hem evde çalışma hem de sahne ve stüdyo kullanımlarında tutarlı performans sağlamak üzere tasarlanmıştır. Ergonomik detayları ve yüksek malzeme kalitesiyle uzun ömürlü bir deneyim sunar.`,
        specs: [
          { label: 'Marka', value: brand.name },
          { label: 'Menşei', value: brand.country },
          ...catDef.specs.map(([label, value]) => ({ label, value }))
        ],
        badges,
        isNew,
        isBestSeller,
        isFeatured,
        createdAt
      })

      sub.productCount += 1
      brand.productCount += 1
      productSeq += 1
    })

    categories.push({
      id: catId,
      name: catDef.name,
      slug: catDef.slug,
      description: catDef.description,
      imageUrl: catImageUrl,
      bannerUrl: catBannerUrl,
      order: catIndex + 1,
      isInHeader: true,
      productCount: products.filter((p) => p.categoryId === catId).length,
      subCategories
    })
  })

  // ---------------------------------------------------------------------------
  // 5. Campaigns (6 original campaigns)
  // ---------------------------------------------------------------------------
  const campaignDefs = [
    {
      title: 'Bahar Sahne Fırsatları',
      slug: 'bahar-sahne-firsatlari',
      description: 'Sahne piyanoları, aktif hoparlörler ve performans ekipmanlarında seçili avantajlar.',
      badgeText: 'SAHNE FIRSATI',
      discountPercent: 20,
      targetUrl: '/category/piyanolar',
      matchCategories: ['piyanolar', 'ses-isik-goruntu']
    },
    {
      title: 'Stüdyo Kurulum Haftası',
      slug: 'studyo-kurulum-haftasi',
      description: 'Ev ve proje stüdyonuzu yenilemek için ses kartı, mikrofon ve monitör paketleri.',
      badgeText: 'STÜDYO HAFTASI',
      discountPercent: 18,
      targetUrl: '/category/studiyo-dj',
      matchCategories: ['studiyo-dj', 'klavyeler']
    },
    {
      title: 'İlk Enstrüman Paketi',
      slug: 'ilk-enstruman-paketi',
      description: 'Müziğe yeni başlayanlar için metod destekli gitar, keman ve klavye seçkisi.',
      badgeText: 'YENİ BAŞLAYANLAR',
      discountPercent: 15,
      targetUrl: '/category/enstruman-egitimi',
      matchCategories: ['enstruman-egitimi', 'lifestyle']
    },
    {
      title: 'Akustik Ton Günleri',
      slug: 'akustik-ton-gunleri',
      description: 'Doğal ağaç gövdeli akustik gitarlar, yaylılar ve nefesli çalgılarda özel dönem.',
      badgeText: 'AKUSTİK SEÇKİ',
      discountPercent: 16,
      targetUrl: '/category/yaylilar',
      matchCategories: ['yaylilar', 'nefesliler']
    },
    {
      title: 'Gitarist Seçimleri',
      slug: 'gitarist-secimleri',
      description: 'Elektro gitarlar, lambalı amfiler ve analog efekt pedallarında seçkin fırsatlar.',
      badgeText: 'GİTAR & TON',
      discountPercent: 22,
      targetUrl: '/category/gitarlar',
      matchCategories: ['gitarlar', 'amfiler', 'efektler']
    },
    {
      title: 'Ritim ve Sahne Enerjisi',
      slug: 'ritim-ve-sahne-enerjisi',
      description: 'Akustik ve dijital davul setleri ile perküsyonlarda özel indirimler.',
      badgeText: 'RİTİM GÜNLERİ',
      discountPercent: 17,
      targetUrl: '/category/davul-perkusyon',
      matchCategories: ['davul-perkusyon']
    }
  ]

  const campaigns = campaignDefs.map((c, idx) => {
    const matchedIds = products
      .filter((p) => c.matchCategories.includes(p.categorySlug) && p.discountPercent > 0)
      .slice(0, 8)
      .map((p) => p.id)

    const imageUrl = `/images/campaigns/${c.slug}.svg`
    writeSvg(`campaigns/${c.slug}.svg`, generateCampaignSvg(c, idx))

    return {
      id: `camp-${String(idx + 1).padStart(2, '0')}`,
      title: c.title,
      slug: c.slug,
      description: c.description,
      imageUrl,
      badgeText: c.badgeText,
      discountPercent: c.discountPercent,
      startDate: '2026-12-01T00:00:00.000Z',
      endDate: '2027-01-31T23:59:59.000Z',
      targetUrl: c.targetUrl,
      isActive: true,
      productIds: matchedIds
    }
  })

  // ---------------------------------------------------------------------------
  // 6. Banners (8 banners matching BannerPlacement values)
  // ---------------------------------------------------------------------------
  const bannerDefs = [
    {
      title: 'Yeni Sezon Sahne Koleksiyonu',
      subtitle: 'Piyanolar, gitarlar ve stüdyo ekipmanlarında seçili fırsatları keşfet.',
      ctaLabel: 'Koleksiyonu İncele',
      targetUrl: '/campaigns',
      placement: 'hero',
      backgroundColor: '#111111',
      slug: 'hero-yeni-sezon'
    },
    {
      title: 'Ev Stüdyonu Kurmaya Hazır Mısın?',
      subtitle: 'Ses kartı, referans monitörü ve kondansatör mikrofonlarda %18 indirim.',
      ctaLabel: 'Stüdyo Ürünleri',
      targetUrl: '/category/studiyo-dj',
      placement: 'hero',
      backgroundColor: '#1F2937',
      slug: 'hero-studyo-kurulum'
    },
    {
      title: 'Gitar, Amfi ve Pedal Üçlüsü',
      subtitle: 'Tonunu bir üst seviyeye taşıyacak Kadenza ve EkoWave serileri stokta.',
      ctaLabel: 'Gitarları Keşfet',
      targetUrl: '/category/gitarlar',
      placement: 'hero',
      backgroundColor: '#D92027',
      slug: 'hero-gitar-ton'
    },
    {
      title: 'Müziğe Doğru Bir Başlangıç Yap',
      subtitle: 'Eğitim paketleri ve nota sehpalarında öğrenci dostu kampanya dönemi.',
      ctaLabel: 'Paketleri Gör',
      targetUrl: '/category/enstruman-egitimi',
      placement: 'home-mid',
      backgroundColor: '#FFD400',
      slug: 'home-mid-baslangic'
    },
    {
      title: 'Akustik & Dijital Piyanolar',
      subtitle: 'Akoron ve Nordses serilerinde ücretsiz kurulum ve hızlı kargo.',
      ctaLabel: 'Piyanolar',
      targetUrl: '/category/piyanolar',
      placement: 'home-grid',
      backgroundColor: '#F5F5F5',
      slug: 'home-grid-piyano'
    },
    {
      title: 'Davul ve Perküsyon Dünyası',
      subtitle: 'Sessiz pratikten sahne performansına kadar Ritmik kalitesi.',
      ctaLabel: 'Davul & Ritim',
      targetUrl: '/category/davul-perkusyon',
      placement: 'home-grid',
      backgroundColor: '#111111',
      slug: 'home-grid-davul'
    },
    {
      title: 'Kategori Vitrini: İndirimli Ürünler',
      subtitle: 'Stoklarla sınırlı özel fiyatlı müzik aletlerini kaçırma.',
      ctaLabel: 'Fırsatları Gör',
      targetUrl: '/search?discounted=true',
      placement: 'category-top',
      backgroundColor: '#111111',
      slug: 'category-top-firsatlar'
    },
    {
      title: 'Orijinal Ürün & 2 Yıl Garanti',
      subtitle: 'Tüm kategorilerde güvenli paketleme ve uzman teknik destek.',
      ctaLabel: 'Detaylı Bilgi',
      targetUrl: '/about',
      placement: 'category-top',
      backgroundColor: '#F5F5F5',
      slug: 'category-top-garanti'
    }
  ]

  const banners = bannerDefs.map((b, idx) => {
    const isWide = b.placement === 'hero' || b.placement === 'home-mid' || b.placement === 'category-top'
    const width = isWide ? 1200 : 640
    const height = b.placement === 'hero' ? 420 : b.placement === 'home-grid' ? 320 : 280
    const imageUrl = `/images/banners/${b.slug}.svg`
    const mobileImageUrl = `/images/banners/${b.slug}-mobile.svg`

    writeSvg(`banners/${b.slug}.svg`, generateBannerSvg(b, width, height))
    writeSvg(`banners/${b.slug}-mobile.svg`, generateBannerSvg(b, 640, 360))

    return {
      id: `banner-${String(idx + 1).padStart(2, '0')}`,
      title: b.title,
      subtitle: b.subtitle,
      ctaLabel: b.ctaLabel,
      targetUrl: b.targetUrl,
      imageUrl,
      mobileImageUrl,
      placement: b.placement,
      backgroundColor: b.backgroundColor,
      order: idx + 1,
      isActive: true
    }
  })

  // ---------------------------------------------------------------------------
  // 7. Stores (6 fictional store locations)
  // ---------------------------------------------------------------------------
  const stores = [
    {
      id: 'store-01',
      name: 'İstanbul Kadıköy Deneyim Mağazası',
      city: 'İstanbul',
      district: 'Kadıköy',
      address: 'Moda Örnek Cad. No: 42, 34710 Kadıköy / İstanbul',
      phone: '0216 555 01 10',
      email: 'kadikoy@ornekmuzik.example',
      workingHours: 'Pzt-Cts 10:00 - 20:00 | Paz 12:00 - 18:00',
      services: ['Deneme Odası', 'Teknik Servis', 'Teslimat Noktası']
    },
    {
      id: 'store-02',
      name: 'İstanbul Beyoğlu Sahne Mağazası',
      city: 'İstanbul',
      district: 'Beyoğlu',
      address: 'Tünel Temsili Sok. No: 18, 34430 Beyoğlu / İstanbul',
      phone: '0212 555 01 20',
      email: 'beyoglu@ornekmuzik.example',
      workingHours: 'Pzt-Cts 10:00 - 20:00 | Paz 12:00 - 19:00',
      services: ['Piyano Galerisi', 'Akustik Test Odası', 'Gitar Ayar Atölyesi']
    },
    {
      id: 'store-03',
      name: 'Ankara Çankaya Mağazası',
      city: 'Ankara',
      district: 'Çankaya',
      address: 'Tunalı Örnek Bulvarı No: 76, 06680 Çankaya / Ankara',
      phone: '0312 555 01 30',
      email: 'ankara@ornekmuzik.example',
      workingHours: 'Pzt-Cts 10:00 - 19:30 | Paz Kapalı',
      services: ['Deneme Odası', 'Eğitim Danışmanlığı', 'Teslimat Noktası']
    },
    {
      id: 'store-04',
      name: 'İzmir Alsancak Mağazası',
      city: 'İzmir',
      district: 'Konak',
      address: 'Kıbrıs Örnek Cad. No: 95, 35220 Alsancak / İzmir',
      phone: '0232 555 01 40',
      email: 'izmir@ornekmuzik.example',
      workingHours: 'Pzt-Cts 10:00 - 20:00 | Paz 12:00 - 18:00',
      services: ['Stüdyo Demo Köşesi', 'Teknik Servis', 'Teslimat Noktası']
    },
    {
      id: 'store-05',
      name: 'Bursa Nilüfer Mağazası',
      city: 'Bursa',
      district: 'Nilüfer',
      address: 'Fatih Sultan Temsili Cad. No: 12, 16110 Nilüfer / Bursa',
      phone: '0224 555 01 50',
      email: 'bursa@ornekmuzik.example',
      workingHours: 'Pzt-Cts 10:00 - 19:30 | Paz Kapalı',
      services: ['Deneme Odası', 'Teslimat Noktası']
    },
    {
      id: 'store-06',
      name: 'Antalya Muratpaşa Mağazası',
      city: 'Antalya',
      district: 'Muratpaşa',
      address: 'Işıklar Örnek Cad. No: 54, 07100 Muratpaşa / Antalya',
      phone: '0242 555 01 60',
      email: 'antalya@ornekmuzik.example',
      workingHours: 'Haftanın Her Günü 10:00 - 20:00',
      services: ['Sahne Sistemleri Danışmanlığı', 'Teslimat Noktası']
    }
  ]

  writeJson('categories.json', categories)
  writeJson('brands.json', brands)
  writeJson('products.json', products)
  writeJson('campaigns.json', campaigns)
  writeJson('banners.json', banners)
  writeJson('stores.json', stores)

  console.log('Veri ve SVG üretimi tamamlandı:')
  console.log(`- categories.json: ${categories.length} kategori`)
  console.log(`- brands.json: ${brands.length} marka`)
  console.log(`- products.json: ${products.length} ürün`)
  console.log(`- campaigns.json: ${campaigns.length} kampanya`)
  console.log(`- banners.json: ${banners.length} banner`)
  console.log(`- stores.json: ${stores.length} mağaza`)
}

main()
