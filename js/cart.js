/* ============================================================
   cart.js - Sepet mantığı (LocalStorage işlemleri)
   - Ürünleri tarayıcı belleğinde (LocalStorage) saklar
   - Header'daki sepet rozetini günceller
   - sepet.html sayfasını dinamik olarak oluşturur
   ============================================================ */
(function () {
    'use strict';

    // Sepetin LocalStorage'da saklandığı anahtar
    var STORAGE_KEY = 'otoparca_cart';

    // Sepet satırlarında ve rozette kullanılacak jenerik parça ikonu (SVG)
    var ICON =
        '<svg width="46" height="46" viewBox="0 0 24 24" fill="none">' +
        '<circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.4"/>' +
        '<circle cx="12" cy="12" r="3.2" stroke="currentColor" stroke-width="1.4"/>' +
        '<path d="M12 3v3M12 18v3M3 12h3M18 12h3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>';

    var TRASH =
        '<svg width="20" height="20" viewBox="0 0 24 24" fill="none">' +
        '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    /* ---------- Temel Veri İşlemleri ---------- */

    // Sepeti LocalStorage'dan okur (her zaman dizi döner)
    function getCart() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
        } catch (e) {
            return [];
        }
    }

    // Sepeti LocalStorage'a yazar
    function saveCart(cart) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    }

    // Fiyatı Türk Lirası biçiminde gösterir: 1.234,56 ₺
    function formatTRY(n) {
        return Number(n).toLocaleString('tr-TR', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }) + ' ₺';
    }

    // Sepetteki toplam ürün adedi (rozet için)
    function getTotalCount() {
        return getCart().reduce(function (sum, item) { return sum + item.qty; }, 0);
    }

    // Ürünlerin toplam tutarı (özet için)
    function getSubtotal() {
        return getCart().reduce(function (sum, item) { return sum + item.price * item.qty; }, 0);
    }

    /* ---------- Sepet Değiştirme İşlemleri ---------- */

    // Ürün ekler; ürün zaten varsa adedini artırır
    function addItem(product) {
        var cart = getCart();
        var existing = cart.find(function (i) { return i.id === product.id; });
        if (existing) {
            existing.qty += product.qty;
        } else {
            cart.push(product);
        }
        saveCart(cart);
        updateBadge();
    }

    function removeItem(id) {
        saveCart(getCart().filter(function (i) { return i.id !== id; }));
        updateBadge();
    }

    // Adedi günceller (en az 1)
    function setQty(id, qty) {
        var cart = getCart();
        var item = cart.find(function (i) { return i.id === id; });
        if (item) { item.qty = Math.max(1, qty); }
        saveCart(cart);
        updateBadge();
    }

    /* ---------- Header Sepet Rozeti ---------- */

    function updateBadge() {
        var count = getTotalCount();
        document.querySelectorAll('[data-cart-count]').forEach(function (el) {
            el.textContent = count;
            // Sepete eklenince kısa bir "zıplama" animasyonu tetikle
            el.classList.remove('cart-icon__badge--bump');
            void el.offsetWidth; // reflow zorla -> animasyon tekrar oynasın
            el.classList.add('cart-icon__badge--bump');
        });
    }

    // Toast bildirimini güvenli şekilde çağırır (main.js tanımlar)
    function notify(message, type) {
        if (typeof window.showToast === 'function') {
            window.showToast(message, type || 'success');
        }
    }

    /* ---------- "Sepete Ekle" Butonları (olay delegasyonu) ---------- */
    // Ürünler products.js tarafından dinamik basıldığından, tek bir
    // document-seviyesi dinleyici kullanırız; böylece sonradan eklenen
    // kartlardaki butonlar da otomatik çalışır.
    function bindAddButtons() {
        document.addEventListener('click', function (e) {
            var btn = e.target.closest('[data-add-to-cart]');
            if (!btn) { return; }

            // Ürün bilgilerini en yakın data-id taşıyan kapsayıcıdan oku
            var host = btn.closest('[data-id]');
            if (!host) { return; }

            var brandEl = host.querySelector('.product-card__brand');
            var qtyInput = host.querySelector('[data-qty-input]'); // detay sayfasındaki adet
            var qty = qtyInput ? (parseInt(qtyInput.value, 10) || 1) : 1;

            addItem({
                id: host.dataset.id,
                name: host.dataset.name,
                price: parseFloat(host.dataset.price),
                brand: brandEl ? brandEl.textContent.trim() : '',
                qty: qty
            });

            // Buton üzerinde kısa "eklendi" geri bildirimi
            btn.classList.add('btn--added');
            setTimeout(function () { btn.classList.remove('btn--added'); }, 900);

            notify(host.dataset.name + ' sepete eklendi!', 'success');
        });
    }

    /* ---------- sepet.html Dinamik Oluşturma ---------- */

    function rowHTML(item) {
        return '' +
            '<article class="cart-row" data-id="' + item.id + '" data-price="' + item.price + '">' +
                '<div class="cart-row__product">' +
                    '<div class="cart-row__img" aria-hidden="true">' + ICON + '</div>' +
                    '<div>' +
                        '<span class="cart-row__brand">' + (item.brand || '') + '</span>' +
                        '<h3 class="cart-row__name"><a href="detay.html?id=' + item.id + '">' + item.name + '</a></h3>' +
                    '</div>' +
                '</div>' +
                '<div class="cart-row__price" data-label="Birim Fiyat">' + formatTRY(item.price) + '</div>' +
                '<div class="cart-row__qty">' +
                    '<div class="qty qty--sm">' +
                        '<button class="qty__btn" type="button" data-qty-decrease aria-label="Adet azalt">−</button>' +
                        '<input class="qty__input" type="text" inputmode="numeric" value="' + item.qty + '" data-qty-input aria-label="Adet" readonly>' +
                        '<button class="qty__btn" type="button" data-qty-increase aria-label="Adet artır">+</button>' +
                    '</div>' +
                '</div>' +
                '<div class="cart-row__total" data-label="Toplam">' + formatTRY(item.price * item.qty) + '</div>' +
                '<button class="cart-row__remove" type="button" data-remove aria-label="Ürünü kaldır">' + TRASH + '</button>' +
            '</article>';
    }

    var EMPTY_HTML =
        '<div class="cart-empty">' +
            '<div class="cart-empty__icon">' + ICON + '</div>' +
            '<h3>Sepetin şu an boş</h3>' +
            '<p>Hemen ürünleri keşfet ve aracın için ihtiyacın olan parçaları ekle.</p>' +
            '<a href="urunler.html" class="btn btn--primary">Ürünleri Keşfet</a>' +
        '</div>';

    function initCartPage() {
        var container = document.querySelector('.cart-items');
        if (!container) { return; } // sepet sayfasında değiliz

        var summary = document.querySelector('.summary');
        var head = container.querySelector('.cart-items__head');
        var foot = container.querySelector('.cart-items__foot');

        function updateSummary(subtotal) {
            if (!summary) { return; }
            var subDd = summary.querySelector('.summary__line dd'); // ilk satır: Ara Toplam
            if (subDd) { subDd.textContent = formatTRY(subtotal); }
            // Kupon indirimi varsa güncelle, yoksa sadece toplamı yaz
            updateSummaryWithCoupon(subtotal);
        }

        function render() {
            var cart = getCart();

            // Önceki satırları ve boş mesajını temizle
            container.querySelectorAll('.cart-row').forEach(function (r) { r.remove(); });
            var existingEmpty = container.querySelector('.cart-empty');
            if (existingEmpty) { existingEmpty.remove(); }

            if (cart.length === 0) {
                if (head) { head.style.display = 'none'; }
                container.insertBefore(
                    document.createRange().createContextualFragment(EMPTY_HTML),
                    foot
                );
                updateSummary(0);
                return;
            }

            if (head) { head.style.display = ''; }
            var rows = cart.map(rowHTML).join('');
            container.insertBefore(
                document.createRange().createContextualFragment(rows),
                foot
            );
            updateSummary(getSubtotal());
        }

        // Satır içi tıklamaları olay delegasyonu ile yönet (adet +/- ve silme)
        container.addEventListener('click', function (e) {
            var row = e.target.closest('.cart-row');
            if (!row) { return; }
            var id = row.dataset.id;
            var item = getCart().find(function (i) { return i.id === id; });

            if (e.target.closest('[data-remove]')) {
                removeItem(id);
                notify('Ürün sepetten kaldırıldı', 'info');
                render();
            } else if (e.target.closest('[data-qty-increase]')) {
                setQty(id, (item ? item.qty : 1) + 1);
                render();
            } else if (e.target.closest('[data-qty-decrease]')) {
                setQty(id, (item ? item.qty : 1) - 1);
                render();
            }
        });

        render();

        // Kupon uygulandıktan sonra refresh event'ini dinle
        document.addEventListener('oto:cart-refresh', render);
    }

    /* ---------- Kupon Kodu Formu ---------- */
    // Geçerli kuponlar (gerçek projede sunucu taraflı olmalı)
    var VALID_COUPONS = { 'OTO10': 10, 'PARCA20': 20, 'YENI15': 15 };
    var appliedCoupon = null;

    function initCouponForm() {
        var form = document.getElementById('coupon-form');
        if (!form) { return; }
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var input = document.getElementById('coupon-input');
            var code = (input ? input.value : '').trim().toUpperCase();
            if (!code) { notify('Lütfen bir kupon kodu girin.', 'info'); return; }
            if (VALID_COUPONS[code]) {
                appliedCoupon = { code: code, pct: VALID_COUPONS[code] };
                notify('🎉 ' + code + ' kodu uygulandı! %' + VALID_COUPONS[code] + ' indirim kazandınız.', 'success');
                renderCartPage();
            } else {
                notify('Geçersiz kupon kodu. Tekrar deneyin.', 'info');
                if (input) { input.value = ''; }
            }
        });
    }

    // Sipariş özeti indirim satırını güncelle (kupon varsa göster)
    function updateSummaryWithCoupon(subtotal) {
        var discountRow = document.querySelector('.summary__line--discount');
        var totalEl = document.querySelector('.summary__total-price');
        if (!discountRow || !totalEl) { return; }
        if (appliedCoupon && subtotal > 0) {
            var disc = subtotal * appliedCoupon.pct / 100;
            discountRow.style.display = '';
            var dd = discountRow.querySelector('dd');
            if (dd) { dd.textContent = '−' + formatTRY(disc); }
            totalEl.textContent = formatTRY(subtotal - disc);
        } else {
            discountRow.style.display = 'none';
            totalEl.textContent = formatTRY(subtotal);
        }
    }

    // Sepet sayfasını yeniden render edip özeti de güncelle
    function renderCartPage() {
        var container = document.querySelector('.cart-items');
        if (!container) { return; }
        // initCartPage mantığını tekrar çalıştırmak yerine basit render:
        var event = new CustomEvent('oto:cart-refresh');
        document.dispatchEvent(event);
    }

    /* ---------- Newsletter Formu ---------- */
    function initNewsletterForms() {
        document.querySelectorAll('.newsletter').forEach(function (form) {
            form.addEventListener('submit', function (e) {
                e.preventDefault();
                var input = form.querySelector('input[type="email"]');
                if (input && input.value) {
                    notify('✅ ' + input.value + ' adresi bültene eklendi!', 'success');
                    input.value = '';
                }
            });
        });
    }

    /* ---------- Başlangıç ---------- */
    function init() {
        updateBadge();       // her sayfada rozeti güncel tut
        bindAddButtons();    // tüm "Sepete Ekle" butonlarını bağla
        initCartPage();      // sepet sayfasındaysak listeyi oluştur
        initCouponForm();    // kupon kodu formu
        initNewsletterForms(); // bülten formları
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
