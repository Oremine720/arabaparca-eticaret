/* ============================================================
   main.js - Genel arayüz işlevleri
   - Mobil hamburger menü
   - Mobil filtre paneli (urunler.html)
   - Fiyat aralığı slider çıktısı
   - Ürün galerisi (detay.html)
   - Adet seçici (detay sayfası)
   - Toast bildirimleri (window.showToast)
   ============================================================ */
(function () {
    'use strict';

    /* ---------- 1. Mobil Hamburger Menü ---------- */
    // Header'daki menüyü küçük ekranlarda açıp kapatır
    function initHamburger() {
        var hamburger = document.getElementById('hamburger');
        var nav = document.getElementById('primary-nav');
        if (!hamburger || !nav) { return; }

        hamburger.addEventListener('click', function () {
            var isOpen = nav.classList.toggle('is-open');
            hamburger.classList.toggle('is-active', isOpen);
            hamburger.setAttribute('aria-expanded', String(isOpen));
        });

        // Bir linke tıklanınca menüyü kapat
        nav.querySelectorAll('.nav__link').forEach(function (link) {
            link.addEventListener('click', function () {
                nav.classList.remove('is-open');
                hamburger.classList.remove('is-active');
                hamburger.setAttribute('aria-expanded', 'false');
            });
        });
    }

    /* ---------- 2. Mobil Filtre Paneli ---------- */
    function initFilterPanel() {
        var toggle = document.getElementById('filter-toggle');
        var sidebar = document.getElementById('filter-sidebar');
        var closeBtn = document.getElementById('filter-close');
        var overlay = document.getElementById('filter-overlay');
        if (!toggle || !sidebar) { return; }

        function open() {
            sidebar.classList.add('is-open');
            if (overlay) { overlay.hidden = false; }
            toggle.setAttribute('aria-expanded', 'true');
        }
        function close() {
            sidebar.classList.remove('is-open');
            if (overlay) { overlay.hidden = true; }
            toggle.setAttribute('aria-expanded', 'false');
        }

        toggle.addEventListener('click', open);
        if (closeBtn) { closeBtn.addEventListener('click', close); }
        if (overlay) { overlay.addEventListener('click', close); }
    }

    /* ---------- 3. Fiyat Aralığı Slider Çıktısı ---------- */
    function initPriceSlider() {
        var slider = document.getElementById('price-slider');
        var output = document.getElementById('price-output');
        if (!slider || !output) { return; }

        function update() {
            output.textContent = Number(slider.value).toLocaleString('tr-TR') + ' ₺';
        }
        slider.addEventListener('input', update);
        update();
    }

    /* ---------- 4. Ürün Galerisi (detay.html) ---------- */
    // Küçük resme tıklayınca büyük görseli değiştirir
    function initGallery() {
        var thumbs = document.querySelectorAll('.gallery__thumb');
        var mainImg = document.getElementById('gallery-main');
        if (!thumbs.length || !mainImg) { return; }

        thumbs.forEach(function (thumb) {
            thumb.addEventListener('click', function () {
                thumbs.forEach(function (t) { t.classList.remove('gallery__thumb--active'); });
                thumb.classList.add('gallery__thumb--active');
                var svg = thumb.querySelector('svg');
                if (svg) {
                    // Büyük görseli seçilen thumbnail'in ikonuyla güncelle
                    mainImg.innerHTML = svg.outerHTML.replace(/width="\d+"/, 'width="160"').replace(/height="\d+"/, 'height="160"');
                }
            });
        });
    }

    /* ---------- 5. Adet Seçici (yalnızca detay sayfası) ---------- */
    // Sepet sayfasındaki adet seçiciler cart.js tarafından yönetilir
    function initQtySteppers() {
        document.querySelectorAll('.qty').forEach(function (qty) {
            if (qty.closest('.cart-row')) { return; } // sepet satırlarını atla

            var input = qty.querySelector('[data-qty-input]');
            var dec = qty.querySelector('[data-qty-decrease]');
            var inc = qty.querySelector('[data-qty-increase]');
            if (!input) { return; }

            if (dec) {
                dec.addEventListener('click', function () {
                    var v = parseInt(input.value, 10) || 1;
                    if (v > 1) { input.value = v - 1; }
                });
            }
            if (inc) {
                inc.addEventListener('click', function () {
                    var v = parseInt(input.value, 10) || 1;
                    input.value = v + 1;
                });
            }
        });
    }

    /* ---------- 6. Toast Bildirimleri ---------- */
    // Global yardımcı: cart.js ve diğer scriptler buradan çağırır
    window.showToast = function (message, type) {
        var container = document.getElementById('toast-container');
        if (!container) { return; }
        type = type || 'success';

        var icons = {
            success: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" fill="currentColor" opacity="0.18"/><path d="m8 12 2.5 2.5L16 9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
            info: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" fill="currentColor" opacity="0.18"/><path d="M12 11v5M12 8h.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
        };

        var toast = document.createElement('div');
        toast.className = 'toast toast--' + type;
        toast.setAttribute('role', 'status');
        toast.innerHTML =
            '<span class="toast__icon">' + (icons[type] || icons.success) + '</span>' +
            '<span class="toast__msg">' + message + '</span>';
        container.appendChild(toast);

        // Açılış animasyonu (bir sonraki frame'de görünür yap)
        requestAnimationFrame(function () { toast.classList.add('is-visible'); });

        // 3 saniye sonra gizle ve DOM'dan kaldır
        setTimeout(function () {
            toast.classList.remove('is-visible');
            toast.addEventListener('transitionend', function () { toast.remove(); }, { once: true });
        }, 3000);
    };

    /* ---------- 7. Scroll-Reveal Animasyonu ---------- */
    // .reveal sınıflı öğeler görünür alana girince yumuşakça belirir.
    // products.js dinamik kart bastığında window.revealNow() ile tekrar taranır.
    var revealObserver = null;
    function initReveal() {
        if (!('IntersectionObserver' in window)) {
            // Destek yoksa hepsini direkt görünür yap
            document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('is-visible'); });
            return;
        }
        revealObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

        scanReveal();
    }
    // Henüz izlenmeyen tüm .reveal öğelerini gözleme al
    function scanReveal() {
        if (!revealObserver) { return; }
        document.querySelectorAll('.reveal:not(.is-visible)').forEach(function (el) {
            revealObserver.observe(el);
        });
    }
    // Dışarıdan (products.js) çağrılabilir köprü
    window.revealNow = scanReveal;

    /* ---------- 8. Yukarı Çık Butonu ---------- */
    function initBackToTop() {
        var btn = document.getElementById('back-to-top');
        if (!btn) { return; }
        window.addEventListener('scroll', function () {
            btn.classList.toggle('is-visible', window.scrollY > 600);
        }, { passive: true });
        btn.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    /* ---------- Başlangıç ---------- */
    function init() {
        initHamburger();
        initFilterPanel();
        initPriceSlider();
        initGallery();
        initQtySteppers();
        initReveal();
        initBackToTop();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
