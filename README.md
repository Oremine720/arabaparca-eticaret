# OtoParça — Araba Yedek Parça E-Ticaret Sitesi

Otomobil tutkunları ve tamirciler için tasarlanmış, modern ve tamamen duyarlı (responsive) bir araba yedek parça satış sitesi. **Sadece HTML5, vanilla CSS3 ve vanilla JavaScript (ES6+)** ile geliştirilmiştir — hiçbir CSS/JS framework'ü kullanılmamıştır.

## ✨ Özellikler

- **Tam responsive tasarım** — masaüstü, tablet ve mobil uyumlu (CSS Grid & Flexbox)
- **Yapışkan (sticky) header** — logo, arama çubuğu, navigasyon ve dinamik sepet rozeti
- **Mobil hamburger menü** ve mobil filtre paneli
- **12 ürünlük dinamik katalog** — `products.js` üzerinden yönetilir
- **Filtreleme** — araç markası, fiyat aralığı (range slider) ve parça türüne göre
- **Ürün detay sayfası** — `?id=` parametresine göre dinamik içerik, galeri ve adet seçici
- **Sepet sistemi** — `LocalStorage` tabanlı, kalıcı sepet
- **Toast bildirimleri** — sepete ekleme için modern, kaybolan bildirimler
- **Ödeme (checkout) akışı** ve **kullanıcı hesabı / giriş / kayıt** sayfaları
- **Blog / bakım rehberi, hakkımızda ve müşteri hizmetleri** sayfaları

## 🛠️ Teknoloji Yığını

| Katman | Teknoloji |
|--------|-----------|
| Yapı | HTML5 (semantik, SEO uyumlu) |
| Stil | CSS3 (vanilla, `:root` değişkenleri, BEM isimlendirme) |
| Etkileşim | Vanilla JavaScript (ES6+) |
| Veri | Tarayıcı `LocalStorage` |

## 📁 Klasör Yapısı

```
/
├── index.html            # Ana sayfa
├── urunler.html          # Ürün listeleme & filtreleme
├── detay.html            # Ürün detay (?id= ile dinamik)
├── sepet.html            # Sepet
├── checkout.html         # Ödeme
├── giris.html / kayit.html / google-giris.html   # Kimlik doğrulama
├── hesap.html            # Kullanıcı hesabı
├── hakkimizda.html / blog.html / musteri.html    # İçerik sayfaları
├── css/
│   └── style.css         # Tüm global ve sayfa stilleri
├── js/
│   ├── main.js           # Genel arayüz (menü, galeri, toast)
│   ├── products.js       # Ürün verisi ve render
│   ├── cart.js           # Sepet mantığı (LocalStorage)
│   └── auth.js           # Giriş/kayıt mantığı
└── assets/
    ├── images/           # Ürün ve banner görselleri
    └── icons/            # SVG ikonlar
```

## 🚀 Çalıştırma

Statik bir site olduğu için derleme adımı yoktur. Yerelde çalıştırmak için:

```bash
# Basit bir yerel sunucu (Python 3)
python -m http.server 8000
```

Ardından tarayıcıda `http://localhost:8000` adresini açın. Alternatif olarak `index.html` dosyasını doğrudan tarayıcıda da açabilirsiniz.

## 📄 Lisans

Bu proje [MIT Lisansı](LICENSE) ile lisanslanmıştır.
