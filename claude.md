# Araba Parçası E-Ticaret Sitesi - Proje Planı ve Geliştirme Adımları

## 1. Proje Özeti
Bu proje, modern, tam duyarlı (responsive) ve profesyonel bir araba yedek parça satış (e-ticaret) sitesinin önyüz (frontend) geliştirilmesini kapsar. Hedef kitle otomobil tutkunları ve tamirciler olduğu için güven veren, hızlı ve net bir arayüz hedeflenmektedir.

## 2. Teknoloji Yığını
*   **HTML5:** Semantik, SEO uyumlu ve erişilebilir etiketleme.
*   **CSS3:** Flexbox/Grid mimarisi, modern UI/UX tasarımı, animasyonlar ve mobil uyumluluk (Media Queries). Herhangi bir CSS framework (Bootstrap, Tailwind vb.) KULLANILMAYACAKTIR; tamamen saf (vanilla) CSS yazılacaktır.
*   **Vanilla JavaScript (ES6+):** Sepet işlemleri, ürün filtreleme, dinamik içerik yükleme ve DOM manipülasyonu.

## 3. Tasarım ve UI/UX Kuralları
*   **Renk Paleti:** Güven veren, profesyonel bir otomotiv teması. Derin siyah veya koyu gri arka planlar, vurgular için yarış kırmızısı veya metalik mavi, metinler için okunabilir beyaz/açık gri tonlar.
*   **Tipografi:** Modern, okunaklı sans-serif fontlar (Örn: Roboto, Montserrat veya Inter).
*   **Etkileşim:** Butonlarda ve ürün kartlarında pürüzsüz "hover" (üzerine gelme) efektleri. Sepete ekleme işlemi sırasında ekranın köşesinde beliren modern "Toast" bildirimleri.

## 4. Klasör ve Dosya Mimarisi
Proje dizininde aşağıdaki yapının kurulması beklenmektedir:

/
├── index.html        (Ana Sayfa)
├── urunler.html      (Kategori ve Listeleme Sayfası)
├── detay.html        (Ürün Detay Sayfası)
├── sepet.html        (Sepet Sayfası)
├── /css
│   └── style.css     (Tüm global ve sayfa bazlı stiller)
├── /js
│   ├── main.js       (Genel işlevler, mobil menü, toast bildirimleri)
│   └── cart.js       (Sepet mantığı, LocalStorage işlemleri)
└── /assets
    ├── /images       (Ürün ve banner görselleri)
    └── /icons        (SVG ikonlar)

## 5. Geliştirme Adımları (Görev Listesi)

**SİSTEM NOTU (CLAUDE İÇİN):** Lütfen bu projeyi aşağıdaki adımları sırasıyla takip ederek geliştir. Bütün projeyi tek seferde yazmaya çalışma. Sadece senden istenen "Görev" (Task) adımını tamamla, ardından kullanıcıdan onay veya yeni komut bekle.

### Görev 1: Temel İskelet ve Ana Sayfa (index.html)
1.  **Header (Üst Menü):** Tüm sayfalar için ortak kullanılacak, yapışkan (sticky) bir Header tasarla. İçinde sol tarafta metin veya görsel Logo, ortada geniş bir Arama Çubuğu, sağ tarafta Navigasyon Linkleri ve üzerinde dinamik sayı rozeti (badge) olan bir Sepet İkonu olsun.
2.  **Hero Section:** Ana sayfaya dikkat çekici bir afiş (banner) bölümü ekle. Büyük bir araç veya parça görseli, iddialı bir slogan ve "Parçaları Keşfet" tarzı bir Call-to-Action (CTA) butonu barındırsın.
3.  **Kategoriler:** Hero bölümünün altına "Popüler Kategoriler" (Örn: Motor, Fren, Süspansiyon, Aydınlatma) için şık, ikonlu veya görselli kartlar (CSS Grid ile 4'lü yapı) tasarla.
4.  **Ürün Vitrini:** "Günün Fırsatları" adında bir ürün grid'i ekle. Her üründe; ürün görseli, marka, ürün adı, fiyat ve vurgulu bir "Sepete Ekle" butonu olsun.
5.  **Footer (Alt Menü):** Kurumsal bilgilerin, müşteri hizmetleri linklerinin, ödeme yöntemleri ikonlarının ve e-bülten aboneliğinin olduğu kapsamlı koyu renkli bir Footer ile ana sayfayı tamamla.

### Görev 2: Ürünler ve Kategori Sayfası (urunler.html)
1.  Header ve Footer kısımlarını `index.html`'den aynı şekilde al.
2.  Sol tarafta form elemanlarından (checkbox, range slider) oluşan bir **Filtreleme Kenar Çubuğu (Sidebar)** tasarla: Araç Markası, Fiyat Aralığı, Parça Türü.
3.  Sağ tarafta ürünlerin listeleneceği geniş alanı CSS Grid kullanarak yapılandır.

### Görev 3: Ürün Detay ve Sepet Sayfası (detay.html & sepet.html)
1.  **detay.html:** Sol tarafta büyük bir ürün görseli (ve altında küçük galeri resimleri), sağ tarafta detaylı ürün açıklaması, uyumlu araçlar listesi, stok durumu ve miktar seçici (artı/eksi butonu) ile büyük bir sepete ekle butonu tasarla.
2.  **sepet.html:** Eklenen ürünlerin satır satır listelendiği, her satırda ürün resmi, adı, adet değiştirme alanı, birim fiyat ve silme ikonunun olduğu bir tablo/liste yapısı kur. Sağ tarafta ise Toplam Tutar ve "Ödemeye Geç" butonunun olduğu bir özet kartı (Order Summary) tasarla.

### Görev 4: JavaScript Dinamikleri
1.  **main.js:** Mobil cihazlar için Header'daki menüyü hamburger menüye dönüştüren (açılır/kapanır) mantığı yaz.
2.  **cart.js:** "Sepete Ekle" butonlarına tıklandığında, ilgili ürünün bilgilerini (ID, isim, fiyat) alan ve tarayıcının `LocalStorage` belleğine kaydeden fonksiyonları yaz. 
3.  **Etkileşim:** Bir ürün sepete eklendiğinde sağ üstteki sepet ikonunun üzerindeki rakam artsın ve ekranın sağ alt köşesinde yeşil renkli, şık bir "Ürün sepete başarıyla eklendi!" bildirimi (toast) 3 saniyeliğine görünüp kaybolsun.

**Kodlama Standartları:** Kodlar yazılırken CSS sınıfları anlamlı isimlendirilmeli (BEM mantığı tercih edilebilir), CSS tarafında `:root` içinde renk değişkenleri (variables) tanımlanmalı ve JavaScript kodlarının kritik noktalarına ne işe yaradıklarını belirten yorum satırları eklenmelidir.