/* ============================================================
   products.js - Ürün kataloğu (tek veri kaynağı) + render mantığı
   ------------------------------------------------------------
   - PRODUCTS: tüm ürünlerin tek merkezi listesi
   - Ana sayfadaki "Günün Fırsatları" vitrinini doldurur
   - urunler.html: arama + filtre (marka/tür/fiyat) + sıralama
   - detay.html: ?id= parametresine göre ürünü dinamik gösterir
   Not: Tüm görseller tutarlılık için sade SVG ikonlardır.
   ============================================================ */
(function () {
    'use strict';

    /* ---------- Parça Türü İkonları (SVG) ---------- */
    // Her ürün kategorisine uygun, tek renkli (currentColor) ikon
    var ICONS = {
        pad:     '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.4"/><circle cx="12" cy="12" r="3.5" stroke="currentColor" stroke-width="1.4"/></svg>',
        disc:    '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.4"/><circle cx="12" cy="12" r="3.5" stroke="currentColor" stroke-width="1.4"/><circle cx="12" cy="12" r="1" fill="currentColor"/></svg>',
        filter:  '<svg viewBox="0 0 24 24" fill="none"><rect x="7" y="4" width="10" height="16" rx="3" stroke="currentColor" stroke-width="1.4"/><path d="M7 9h10M7 15h10" stroke="currentColor" stroke-width="1.4"/></svg>',
        spark:   '<svg viewBox="0 0 24 24" fill="none"><path d="M11 3h2v5h-2zM10 8h4l-1 4h-2zM11 12h2v6l-1 3-1-3z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>',
        shock:   '<svg viewBox="0 0 24 24" fill="none"><path d="M12 2v4M12 18v4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><path d="M9 6h6M9 18h6M10 6c0 3-2 3-2 6s2 3 2 6M14 6c0 3 2 3 2 6s-2 3-2 6" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
        bulb:    '<svg viewBox="0 0 24 24" fill="none"><path d="M9 18h6M10 21h4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.5.4.5 1 .5 1.6h6c0-.6 0-1.2.5-1.6A6 6 0 0 0 12 3z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg>',
        oil:     '<svg viewBox="0 0 24 24" fill="none"><path d="M9 8h6v11a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1z" stroke="currentColor" stroke-width="1.4"/><path d="M10 8V5h4v3M9 13h6" stroke="currentColor" stroke-width="1.4"/></svg>',
        belt:    '<svg viewBox="0 0 24 24" fill="none"><circle cx="8" cy="12" r="4" stroke="currentColor" stroke-width="1.4"/><circle cx="17" cy="12" r="3" stroke="currentColor" stroke-width="1.4"/><path d="M8 8h9M8 16h9" stroke="currentColor" stroke-width="1.4"/></svg>',
        battery: '<svg viewBox="0 0 24 24" fill="none"><rect x="3" y="8" width="18" height="11" rx="2" stroke="currentColor" stroke-width="1.4"/><path d="M7 8V6h3v2M14 8V6h3v2M7 13h2M15 13h2M16 12v2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
        clutch:  '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.4"/><circle cx="12" cy="12" r="2" stroke="currentColor" stroke-width="1.4"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
        arm:     '<svg viewBox="0 0 24 24" fill="none"><circle cx="6" cy="7" r="2" stroke="currentColor" stroke-width="1.4"/><circle cx="18" cy="17" r="2" stroke="currentColor" stroke-width="1.4"/><path d="m7.5 8.5 9 7" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>'
    };

    // Kategori kodu -> okunabilir etiket
    var CATEGORY_LABELS = {
        motor: 'Motor', fren: 'Fren Sistemleri', suspansiyon: 'Süspansiyon',
        aydinlatma: 'Aydınlatma', filtre: 'Filtre & Yağ', elektrik: 'Elektrik & Akü'
    };

    /* ---------- Ürün Görseli Haritası ---------- */
    // Her ürünün gerçek fotoğraf yolu; bulunamazsa SVG ikon fallback devreye girer
    var PRODUCT_IMAGES = {
        'P-1001': 'assets/images/products/brake-pads.jpg',
        'P-1002': 'assets/images/products/oil-filter.jpg',
        'P-1003': 'assets/images/products/spark-plugs.jpg',
        'P-1004': 'assets/images/products/shock-absorber.jpg',
        'P-1005': 'assets/images/products/xenon-bulb.jpg',
        'P-1006': 'assets/images/products/motor-oil.jpg',
        'P-1007': 'assets/images/products/timing-belt.jpg',
        'P-1008': 'assets/images/products/car-battery.jpg',
        'P-1009': 'assets/images/products/clutch-kit.jpg',
        'P-1010': 'assets/images/products/brake-disc.jpg',
        'P-1011': 'assets/images/products/led-fog-light.jpg',
        'P-1012': 'assets/images/products/control-arm.jpg'
    };


    /* ---------- TEK MERKEZİ ÜRÜN LİSTESİ ---------- */
    var PRODUCTS = [
        {
            id: 'P-1001', name: 'Ön Fren Balatası Seti', brand: 'BOSCH', icon: 'pad',
            price: 749.90, oldPrice: 937.00, category: 'fren', sku: 'BSC-0986',
            rating: 4.5, ratingCount: 128, stock: 24, fits: ['bmw', 'mercedes', 'volkswagen'],
            desc: 'Düşük tozlanma ve yüksek frenleme performansı sunan Bosch fren balatası seti. Aşınmaya dayanıklı kompozit yapısı sayesinde uzun ömürlü, gıcırtısız ve sessiz fren deneyimi sağlar. ECE R90 sertifikalıdır.',
            compat: ['BMW 3 Serisi (F30) 2012–2019', 'BMW 4 Serisi (F32) 2013–2020', 'BMW X1 (E84) 2009–2015', 'Mercedes C-Serisi (W205) 2014–2021']
        },
        {
            id: 'P-1002', name: 'Motor Yağ Filtresi', brand: 'MANN-FILTER', icon: 'filter',
            price: 189.50, oldPrice: 223.00, category: 'filtre', sku: 'MNN-W712',
            rating: 4.7, ratingCount: 342, stock: 80, fits: ['volkswagen', 'ford', 'renault', 'toyota'],
            desc: 'Yüksek filtreleme verimliliğiyle motor yağını partiküllerden arındıran Mann-Filter yağ filtresi. Orijinal ekipman kalitesinde, uzun değişim aralığı sunar.',
            compat: ['VW Golf 7 1.4 TSI', 'Ford Focus 1.6 TDCi', 'Renault Clio 1.5 dCi', 'Toyota Corolla 1.6']
        },
        {
            id: 'P-1003', name: 'İridyum Buji Takımı (4\'lü)', brand: 'NGK', icon: 'spark',
            price: 412.00, oldPrice: 588.00, category: 'motor', sku: 'NGK-ILZKR7',
            rating: 4.8, ratingCount: 211, stock: 45, fits: ['bmw', 'volkswagen', 'toyota'],
            desc: 'İridyum uçlu NGK buji takımı; daha hızlı ateşleme, düşük yakıt tüketimi ve pürüzsüz rölanti sağlar. Uzun ömürlü iridyum elektrot teknolojisi.',
            compat: ['VW Polo 1.2 TSI', 'BMW 1 Serisi (F20)', 'Toyota Yaris 1.5']
        },
        {
            id: 'P-1004', name: 'Ön Amortisör (Sağ)', brand: 'MONROE', icon: 'shock',
            price: 1290.00, oldPrice: 1433.00, category: 'suspansiyon', sku: 'MNR-G8108',
            rating: 4.4, ratingCount: 76, stock: 12, fits: ['ford', 'renault'],
            desc: 'Monroe gaz basınçlı ön amortisör; yol tutuşunu artırır, sürüş konforunu yükseltir ve fren mesafesini kısaltır. OE kalitesinde montaja hazır.',
            compat: ['Ford Focus Mk3 2011–2018', 'Renault Megane III 2008–2016']
        },
        {
            id: 'P-1005', name: 'H7 Xenon Far Ampulü (2\'li)', brand: 'PHILIPS', icon: 'bulb',
            price: 324.90, oldPrice: 433.00, category: 'aydinlatma', sku: 'PHL-X-TREME',
            rating: 4.6, ratingCount: 519, stock: 60, fits: ['bmw', 'mercedes', 'volkswagen', 'ford', 'renault', 'toyota'],
            desc: 'Philips X-tremeVision H7 ampul seti; %150\'ye varan daha fazla ışık ve daha uzun görüş mesafesi. Gece sürüşünde üstün güvenlik.',
            compat: ['Tüm H7 soketli araçlar']
        },
        {
            id: 'P-1006', name: 'EDGE 5W-30 Tam Sentetik (4L)', brand: 'CASTROL', icon: 'oil',
            price: 899.00, oldPrice: 1099.00, category: 'filtre', sku: 'CST-EDGE-530',
            rating: 4.9, ratingCount: 803, stock: 120, fits: ['bmw', 'mercedes', 'volkswagen', 'ford'],
            desc: 'Castrol EDGE 5W-30 tam sentetik motor yağı; Fluid Titanium teknolojisiyle metal teması azaltır, motor ömrünü uzatır. ACEA C3, VW 504/507 onaylı.',
            compat: ['Benzinli ve dizel motorlar (5W-30 spesifikasyonu)']
        },
        {
            id: 'P-1007', name: 'Triger Kayışı Seti', brand: 'CONTINENTAL', icon: 'belt',
            price: 2150.00, oldPrice: 2443.00, category: 'motor', sku: 'CNT-CT1139',
            rating: 4.5, ratingCount: 64, stock: 9, fits: ['volkswagen', 'ford', 'renault'],
            desc: 'Continental triger kayışı seti (kayış + gergi rulmanı). Yüksek mukavemetli kord yapısı, sessiz çalışma ve uzun değişim aralığı sunar.',
            compat: ['VW 1.6 TDI', 'Ford 1.6 TDCi', 'Renault 1.5 dCi']
        },
        {
            id: 'P-1008', name: 'Blue Dynamic 72Ah Akü', brand: 'VARTA', icon: 'battery',
            price: 2890.00, oldPrice: 3140.00, category: 'elektrik', sku: 'VRT-E43',
            rating: 4.7, ratingCount: 158, stock: 30, fits: ['bmw', 'mercedes', 'volkswagen', 'ford', 'renault', 'toyota'],
            desc: 'Varta Blue Dynamic 72Ah 680A akü; yüksek marş gücü, bakım gerektirmeyen yapı ve uzun ömür. PowerFrame ızgara teknolojisi.',
            compat: ['Orta-üst segment binek araçlar (72Ah yuva)']
        },
        {
            id: 'P-1009', name: 'Debriyaj Baskı & Balata Seti', brand: 'SACHS', icon: 'clutch',
            price: 1875.00, oldPrice: null, category: 'motor', sku: 'SCH-3000',
            rating: 4.3, ratingCount: 41, stock: 7, fits: ['ford', 'renault', 'volkswagen'],
            desc: 'Sachs debriyaj seti (baskı + balata + rulman). Pürüzsüz kavrama, uzun ömür ve OE uyumu. Profesyonel montaj önerilir.',
            compat: ['VW Golf 1.6', 'Ford Focus 1.6', 'Renault Megane 1.5 dCi']
        },
        {
            id: 'P-1010', name: 'Fren Diski (Ön İkili)', brand: 'BREMBO', icon: 'disc',
            price: 1340.00, oldPrice: 1718.00, category: 'fren', sku: 'BRM-09A',
            rating: 4.8, ratingCount: 97, stock: 18, fits: ['bmw', 'mercedes'],
            desc: 'Brembo havalandırmalı ön fren diski (2 adet). Yüksek ısı dağılımı, deformasyona direnç ve titreşimsiz frenleme. UV korumalı kaplama.',
            compat: ['BMW 3 Serisi (F30)', 'Mercedes C-Serisi (W205)']
        },
        {
            id: 'P-1011', name: 'LED Sis Farı Seti', brand: 'HELLA', icon: 'bulb',
            price: 640.00, oldPrice: null, category: 'aydinlatma', sku: 'HLA-LED-FOG',
            rating: 4.4, ratingCount: 52, stock: 22, fits: ['volkswagen', 'ford', 'toyota'],
            desc: 'Hella LED sis farı seti; geniş ışık huzmesi, düşük enerji tüketimi ve uzun ömür. Sis ve yağmurda net görüş sağlar.',
            compat: ['Universal montaj kiti dahildir']
        },
        {
            id: 'P-1012', name: 'Alt Salıncak Kolu (Sol)', brand: 'FEBI BILSTEIN', icon: 'arm',
            price: 528.00, oldPrice: 614.00, category: 'suspansiyon', sku: 'FEB-21097',
            rating: 4.2, ratingCount: 38, stock: 15, fits: ['volkswagen', 'ford'],
            desc: 'Febi Bilstein alt salıncak kolu (rotil dahil). Direksiyon hassasiyetini ve yol tutuşunu iyileştirir. OE kalitesinde, montaya hazır.',
            compat: ['VW Passat B7', 'Ford Mondeo Mk4']
        }
    ];



    // Dışarıya aç (gerekirse konsoldan erişim / genişletme için)
    window.OTO_PRODUCTS = PRODUCTS;

    /* ---------- Yardımcılar ---------- */
    function formatTRY(n) {
        return Number(n).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₺';
    }

    // İndirim yüzdesi (eski fiyat varsa)
    function discountPct(p) {
        if (!p.oldPrice) { return 0; }
        return Math.round((1 - p.price / p.oldPrice) * 100);
    }

    // Yıldız puanını görsel olarak üretir (dolu/yarım/boş)
    function starsHTML(rating) {
        var full = Math.floor(rating);
        var half = rating - full >= 0.5;
        var s = '';
        for (var i = 0; i < full; i++) { s += '★'; }
        if (half) { s += '<span class="rating__half">★</span>'; }
        return s;
    }

    /* ---------- Ürün Kartı HTML'i ---------- */
    function productCardHTML(p, opts) {
        opts = opts || {};
        var badge = p.oldPrice ? '<span class="product-card__badge">-%' + discountPct(p) + '</span>' : '';
        var oldPrice = p.oldPrice ? '<span class="product-card__old-price">' + formatTRY(p.oldPrice) + '</span>' : '';
        var detailUrl = 'detay.html?id=' + p.id;
        var nameHTML = '<a href="' + detailUrl + '" class="product-card__link">' + p.name + '</a>';

        // Gerçek ürün fotoğrafı varsa img, yoksa SVG ikon fallback
        var imgSrc = PRODUCT_IMAGES[p.id];
        var mediaInner = imgSrc
            ? '<img class="product-card__photo" src="' + imgSrc + '" alt="' + p.brand + ' ' + p.name + '" loading="lazy">'
            : '<div class="product-card__img" aria-hidden="true">' + ICONS[p.icon] + '</div>';

        return '' +
            '<article class="product-card reveal" data-id="' + p.id + '" data-name="' + p.brand + ' ' + p.name + '" data-price="' + p.price + '">' +
                '<a class="product-card__media" href="' + detailUrl + '" aria-label="' + p.name + ' detayları">' +
                    badge +
                    mediaInner +
                '</a>' +
                '<div class="product-card__body">' +
                    '<span class="product-card__brand">' + p.brand + '</span>' +
                    '<h3 class="product-card__name">' + nameHTML + '</h3>' +
                    '<div class="product-card__rating" aria-label="' + p.rating + ' / 5">' +
                        '<span class="product-card__stars" aria-hidden="true">' + starsHTML(p.rating) + '</span>' +
                        '<span class="product-card__rcount">(' + p.ratingCount + ')</span>' +
                    '</div>' +
                    '<div class="product-card__price-row">' +
                        '<span class="product-card__price">' + formatTRY(p.price) + '</span>' + oldPrice +
                    '</div>' +
                    (p.stock > 0
                        ? '<button class="btn btn--primary btn--block" type="button" data-add-to-cart>Sepete Ekle</button>'
                        : '<button class="btn btn--block btn--out-of-stock" type="button" disabled>Tükendi</button>') +
                '</div>' +
            '</article>';
    }

    /* ---------- Ana Sayfa: Günün Fırsatları ---------- */
    function renderFeatured() {
        var grid = document.getElementById('featured-grid');
        if (!grid) { return; }
        // İndirimli ilk 8 ürünü göster
        var featured = PRODUCTS.filter(function (p) { return p.oldPrice; }).slice(0, 8);
        grid.innerHTML = featured.map(function (p) { return productCardHTML(p); }).join('');
    }

    /* ---------- urunler.html: Katalog + Filtre + Sıralama ---------- */
    function initCatalog() {
        var grid = document.getElementById('catalog-grid');
        if (!grid) { return; } // katalog sayfasında değiliz

        var countEl = document.querySelector('.catalog__count strong');
        var sortSelect = document.querySelector('.sort__select');
        var priceSlider = document.getElementById('price-slider');
        var searchInput = document.querySelector('.search__input');
        var form = document.querySelector('.filters__form');
        var params = new URLSearchParams(window.location.search);

        // URL parametrelerini başlangıç durumuna uygula
        function preselectFromURL() {
            var kategori = params.get('kategori');
            var marka = params.get('marka');
            var q = params.get('q');
            if (kategori) {
                var turBox = document.querySelector('input[name="tur"][value="' + kategori + '"]');
                if (turBox) { turBox.checked = true; }
            }
            if (marka) {
                var markaBox = document.querySelector('input[name="marka"][value="' + marka + '"]');
                if (markaBox) { markaBox.checked = true; }
            }
            if (q && searchInput) { searchInput.value = q; }
        }

        // Seçili checkbox değerlerini diziye çevirir
        function checkedValues(name) {
            return Array.prototype.map.call(
                document.querySelectorAll('input[name="' + name + '"]:checked'),
                function (el) { return el.value; }
            );
        }

        // Aktif filtrelere göre ürünleri süz + sırala
        function getResults() {
            var markalar = checkedValues('marka');
            var turler = checkedValues('tur');
            var maxPrice = priceSlider ? Number(priceSlider.value) : Infinity;
            var query = (searchInput && searchInput.value || '').trim().toLowerCase();

            var list = PRODUCTS.filter(function (p) {
                if (turler.length && turler.indexOf(p.category) === -1) { return false; }
                if (markalar.length && !markalar.some(function (m) { return p.fits.indexOf(m) !== -1; })) { return false; }
                if (p.price > maxPrice) { return false; }
                if (query) {
                    var hay = (p.name + ' ' + p.brand + ' ' + (CATEGORY_LABELS[p.category] || '')).toLowerCase();
                    if (hay.indexOf(query) === -1) { return false; }
                }
                return true;
            });

            // Sıralama
            var sort = sortSelect ? sortSelect.value : 'populer';
            list.sort(function (a, b) {
                if (sort === 'artan') { return a.price - b.price; }
                if (sort === 'azalan') { return b.price - a.price; }
                if (sort === 'yeni') { return a.id < b.id ? 1 : -1; }
                return b.rating - a.rating; // populer = puana göre
            });
            return list;
        }

        // Sonuçları ekrana bas
        function render() {
            var results = getResults();
            if (countEl) { countEl.textContent = results.length; }

            if (!results.length) {
                grid.innerHTML =
                    '<div class="catalog__empty">' +
                        '<h3>Sonuç bulunamadı</h3>' +
                        '<p>Filtreleri değiştirmeyi veya temizlemeyi deneyin.</p>' +
                    '</div>';
                return;
            }
            grid.innerHTML = results.map(function (p) { return productCardHTML(p, { linkName: true }); }).join('');
            // Yeni eklenen kartların görünür animasyonunu tetikle (main.js dinler)
            if (typeof window.revealNow === 'function') { window.revealNow(); }
        }

        preselectFromURL();
        render();

        // Etkileşimler -> anlık yeniden render
        if (form) {
            form.addEventListener('change', render);
            form.addEventListener('submit', function (e) { e.preventDefault(); render(); });
            form.addEventListener('reset', function () { setTimeout(render, 0); });
        }
        if (sortSelect) { sortSelect.addEventListener('change', render); }
        if (priceSlider) { priceSlider.addEventListener('input', render); }
        // Header arama kutusu: katalog sayfasında canlı filtre
        if (searchInput) {
            var searchForm = searchInput.closest('form');
            if (searchForm) { searchForm.addEventListener('submit', function (e) { e.preventDefault(); render(); }); }
            searchInput.addEventListener('input', render);
        }
    }

    /* ---------- detay.html: ?id= ile dinamik ürün ---------- */
    function initDetail() {
        var root = document.querySelector('.product-detail');
        if (!root) { return; } // detay sayfasında değiliz

        var params = new URLSearchParams(window.location.search);
        var id = params.get('id');
        var p = PRODUCTS.find(function (x) { return x.id === id; }) || PRODUCTS[0];

        // Cart.js'in okuyacağı veri öznitelikleri
        root.dataset.id = p.id;
        root.dataset.name = p.brand + ' ' + p.name;
        root.dataset.price = p.price;

        // Yardımcı: seçiciyi güvenle doldur
        function setText(sel, value) { var el = root.querySelector(sel); if (el) { el.textContent = value; } }
        function setHTML(sel, value) { var el = root.querySelector(sel); if (el) { el.innerHTML = value; } }

        document.title = p.brand + ' ' + p.name + ' | OtoParça';

        // Breadcrumb
        var crumbCat = document.querySelector('[data-detail-cat]');
        if (crumbCat) {
            crumbCat.textContent = CATEGORY_LABELS[p.category] || 'Ürünler';
            crumbCat.setAttribute('href', 'urunler.html?kategori=' + p.category);
        }
        var crumbCur = document.querySelector('[data-detail-current]');
        if (crumbCur) { crumbCur.textContent = p.name; }

        // Galeri ana görseli + thumbnaillar
        var mainImg = document.getElementById('gallery-main');
        if (mainImg) { mainImg.innerHTML = ICONS[p.icon]; }
        var badge = root.querySelector('.gallery .product-card__badge');
        if (badge) {
            if (p.oldPrice) { badge.textContent = '-%' + discountPct(p); badge.style.display = ''; }
            else { badge.style.display = 'none'; }
        }

        // Bilgi paneli
        setText('[data-detail-brand]', p.brand);
        setText('[data-detail-title]', p.name);
        setHTML('[data-detail-stars]', starsHTML(p.rating));
        setText('[data-detail-rcount]', '(' + p.ratingCount + ' değerlendirme)');
        setHTML('[data-detail-sku]', 'Ürün Kodu: <strong>' + p.sku + '</strong>');
        setText('[data-detail-price]', formatTRY(p.price));

        var oldEl = root.querySelector('[data-detail-old]');
        var saveEl = root.querySelector('[data-detail-save]');
        if (p.oldPrice) {
            if (oldEl) { oldEl.textContent = formatTRY(p.oldPrice); oldEl.style.display = ''; }
            if (saveEl) { saveEl.textContent = formatTRY(p.oldPrice - p.price) + ' tasarruf'; saveEl.style.display = ''; }
        } else {
            if (oldEl) { oldEl.style.display = 'none'; }
            if (saveEl) { saveEl.style.display = 'none'; }
        }

        // Stok durumu
        var stockEl = root.querySelector('[data-detail-stock]');
        if (stockEl) {
            if (p.stock > 0) {
                stockEl.className = 'stock stock--in';
                stockEl.innerHTML = '<span class="stock__dot" aria-hidden="true"></span> Stokta var — <strong>' + p.stock + ' adet · 24 saatte kargoda</strong>';
            } else {
                stockEl.className = 'stock stock--out';
                stockEl.innerHTML = '<span class="stock__dot" aria-hidden="true"></span> <strong>Geçici olarak tükendi</strong>';
            }
        }

        setText('[data-detail-desc]', p.desc);
        setHTML('[data-detail-compat]', p.compat.map(function (c) { return '<li>' + c + '</li>'; }).join(''));

        // İlgili ürünler (aynı kategoriden 4 ürün)
        var relatedGrid = document.getElementById('related-grid');
        if (relatedGrid) {
            var related = PRODUCTS.filter(function (x) { return x.category === p.category && x.id !== p.id; }).slice(0, 4);
            if (!related.length) { related = PRODUCTS.filter(function (x) { return x.id !== p.id; }).slice(0, 4); }
            relatedGrid.innerHTML = related.map(function (x) { return productCardHTML(x, { linkName: true }); }).join('');
        }
    }

    /* ---------- Başlangıç ---------- */
    function init() {
        renderFeatured();
        initCatalog();
        initDetail();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
