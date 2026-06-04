/* ============================================================
   auth.js — OtoParça Kimlik Doğrulama Sistemi
   - localStorage tabanlı kullanıcı yönetimi
   - Şifreler hash'lenerek saklanır (btoa - demo amaçlı)
   - Header'ı dinamik olarak günceller
   ============================================================ */
(function () {
    'use strict';

    var USERS_KEY    = 'oto_users';
    var SESSION_KEY  = 'oto_session';

    /* ---------- Temel Yardımcılar ---------- */
    function getUsers() {
        try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; } catch(e) { return []; }
    }
    function saveUsers(users) { localStorage.setItem(USERS_KEY, JSON.stringify(users)); }

    function getSession() {
        try { return JSON.parse(localStorage.getItem(SESSION_KEY)); } catch(e) { return null; }
    }
    function saveSession(user) { localStorage.setItem(SESSION_KEY, JSON.stringify(user)); }
    function clearSession() { localStorage.removeItem(SESSION_KEY); }

    // Basit hash (demo): gerçek projede bcrypt kullanılmalı
    function hashPass(pw) { return btoa(unescape(encodeURIComponent(pw + '_oto2026'))); }

    /* ---------- Auth İşlemleri (window.OTO_AUTH) ---------- */
    window.OTO_AUTH = {

        isLoggedIn: function() { return !!getSession(); },

        getUser: function() { return getSession(); },

        register: function(name, email, password) {
            var users = getUsers();
            if (users.find(function(u){ return u.email.toLowerCase() === email.toLowerCase(); })) {
                return { ok: false, msg: 'Bu e-posta adresi zaten kayıtlı.' };
            }
            if (password.length < 6) {
                return { ok: false, msg: 'Şifre en az 6 karakter olmalıdır.' };
            }
            var user = {
                id: 'USR-' + Date.now(),
                name: name.trim(),
                email: email.toLowerCase().trim(),
                password: hashPass(password),
                avatar: name.trim().charAt(0).toUpperCase(),
                createdAt: new Date().toISOString(),
                orders: [],
                addresses: [],
                wishlist: []
            };
            users.push(user);
            saveUsers(users);
            // Kaydı yaptıktan sonra otomatik giriş
            var sessionUser = Object.assign({}, user);
            delete sessionUser.password;
            saveSession(sessionUser);
            return { ok: true, user: sessionUser };
        },

        login: function(email, password) {
            var users = getUsers();
            var user = users.find(function(u){ return u.email.toLowerCase() === email.toLowerCase(); });
            if (!user) { return { ok: false, msg: 'Bu e-posta adresiyle kayıtlı hesap bulunamadı.' }; }
            if (user.password !== hashPass(password)) { return { ok: false, msg: 'Şifre hatalı. Lütfen tekrar deneyin.' }; }
            var sessionUser = Object.assign({}, user);
            delete sessionUser.password;
            saveSession(sessionUser);
            return { ok: true, user: sessionUser };
        },

        loginWithGoogle: function(name, email) {
            var users = getUsers();
            var user = users.find(function(u){ return u.email.toLowerCase() === email.toLowerCase(); });
            if (!user) {
                user = {
                    id: 'USR-GGL-' + Date.now(),
                    name: name.trim(),
                    email: email.toLowerCase().trim(),
                    password: 'GOOGLE_OAUTH_ACCOUNT',
                    avatar: name.trim().charAt(0).toUpperCase(),
                    createdAt: new Date().toISOString(),
                    orders: [],
                    addresses: [],
                    wishlist: []
                };
                users.push(user);
                saveUsers(users);
            }
            var sessionUser = Object.assign({}, user);
            delete sessionUser.password;
            saveSession(sessionUser);
            return { ok: true, user: sessionUser };
        },


        logout: function() {
            clearSession();
            window.location.href = 'index.html';
        },

        updateProfile: function(data) {
            var session = getSession();
            if (!session) { return; }
            var users = getUsers();
            var idx = users.findIndex(function(u){ return u.id === session.id; });
            if (idx < 0) { return; }
            // Güncellenebilir alanlar
            if (data.name) { users[idx].name = data.name; session.name = data.name; session.avatar = data.name.charAt(0).toUpperCase(); }
            if (data.phone) { users[idx].phone = data.phone; session.phone = data.phone; }
            if (data.birthdate) { users[idx].birthdate = data.birthdate; session.birthdate = data.birthdate; }
            if (data.newPassword) {
                users[idx].password = hashPass(data.newPassword);
            }
            saveUsers(users);
            saveSession(session);
            return session;
        },

        addToWishlist: function(productId, productName) {
            var session = getSession();
            if (!session) { window.location.href = 'giris.html'; return; }
            var users = getUsers();
            var idx = users.findIndex(function(u){ return u.id === session.id; });
            if (idx < 0) { return; }
            if (!users[idx].wishlist) { users[idx].wishlist = []; }
            if (users[idx].wishlist.find(function(w){ return w.id === productId; })) {
                if (typeof window.showToast === 'function') { window.showToast('Ürün zaten favorilerde.', 'info'); }
                return;
            }
            users[idx].wishlist.push({ id: productId, name: productName, addedAt: new Date().toISOString() });
            saveUsers(users);
            session.wishlist = users[idx].wishlist;
            saveSession(session);
            if (typeof window.showToast === 'function') { window.showToast('❤️ Favorilere eklendi!', 'success'); }
        },

        addMockOrder: function(items, total) {
            var session = getSession();
            if (!session) { return; }
            var users = getUsers();
            var idx = users.findIndex(function(u){ return u.id === session.id; });
            if (idx < 0) { return; }
            if (!users[idx].orders) { users[idx].orders = []; }
            var order = {
                id: 'OTP-' + new Date().getFullYear() + '-' + Math.floor(10000 + Math.random() * 90000),
                items: items || [],
                total: total || 0,
                status: 'Hazırlanıyor',
                createdAt: new Date().toISOString(),
                shipping: { carrier: 'MNG Kargo', trackingNo: Math.floor(10000000 + Math.random() * 90000000).toString() }
            };
            users[idx].orders.unshift(order);
            saveUsers(users);
            session.orders = users[idx].orders;
            saveSession(session);
            return order;
        }
    };

    /* ---------- Header Auth Bileşeni ---------- */
    function renderAuthButton() {
        var container = document.getElementById('auth-btn');
        if (!container) { return; }

        var user = OTO_AUTH.getUser();

        if (!user) {
            // Giriş yapılmamış → İkona tıklayınca giriş sayfasına git
            container.innerHTML =
                '<a href="giris.html" class="auth-btn auth-btn--guest" aria-label="Giriş Yap" title="Giriş Yap">' +
                    '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
                        '<circle cx="12" cy="8" r="4" stroke="currentColor" stroke-width="1.8"/>' +
                        '<path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' +
                    '</svg>' +
                '</a>';
        } else {
            // Giriş yapılmış → Avatar + dropdown
            container.innerHTML =
                '<div class="auth-btn auth-btn--user" id="auth-dropdown-trigger" tabindex="0" aria-haspopup="true" aria-expanded="false">' +
                    '<div class="auth-avatar" aria-hidden="true">' + user.avatar + '</div>' +
                    '<span class="auth-name">' + user.name.split(' ')[0] + '</span>' +
                    '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 9l6 6 6-6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>' +
                    '<div class="auth-dropdown" id="auth-dropdown" role="menu">' +
                        '<div class="auth-dropdown__user">' +
                            '<div class="auth-avatar auth-avatar--lg" aria-hidden="true">' + user.avatar + '</div>' +
                            '<div><strong>' + user.name + '</strong><small>' + user.email + '</small></div>' +
                        '</div>' +
                        '<a href="hesap.html" class="auth-dropdown__item" role="menuitem">' +
                            '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="8" r="4" stroke="currentColor" stroke-width="1.6"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>' +
                            'Hesabım' +
                        '</a>' +
                        '<a href="hesap.html?tab=siparisler" class="auth-dropdown__item" role="menuitem">' +
                            '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" stroke-width="1.6"/><path d="M3 9h18M9 21V9" stroke="currentColor" stroke-width="1.6"/></svg>' +
                            'Siparişlerim' +
                        '</a>' +
                        '<a href="hesap.html?tab=favoriler" class="auth-dropdown__item" role="menuitem">' +
                            '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" stroke="currentColor" stroke-width="1.6"/></svg>' +
                            'Favorilerim' +
                        '</a>' +
                        '<div class="auth-dropdown__divider"></div>' +
                        '<button class="auth-dropdown__item auth-dropdown__item--danger" role="menuitem" onclick="OTO_AUTH.logout()">' +
                            '<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><polyline points="16 17 21 12 16 7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><line x1="21" y1="12" x2="9" y2="12" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>' +
                            'Çıkış Yap' +
                        '</button>' +
                    '</div>' +
                '</div>';

            // Dropdown aç/kapat
            var trigger = document.getElementById('auth-dropdown-trigger');
            var dropdown = document.getElementById('auth-dropdown');
            if (trigger && dropdown) {
                trigger.addEventListener('click', function(e) {
                    e.stopPropagation();
                    var open = trigger.getAttribute('aria-expanded') === 'true';
                    trigger.setAttribute('aria-expanded', !open);
                    dropdown.classList.toggle('auth-dropdown--open', !open);
                });
                document.addEventListener('click', function() {
                    dropdown.classList.remove('auth-dropdown--open');
                    trigger.setAttribute('aria-expanded', 'false');
                });
                trigger.addEventListener('keydown', function(e) {
                    if (e.key === 'Enter' || e.key === ' ') { trigger.click(); }
                });
            }
        }
    }

    // DOM hazır olunca auth butonunu oluştur
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', renderAuthButton);
    } else {
        renderAuthButton();
    }

})();
