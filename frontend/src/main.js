/**
 * SmartFit v3 - Main Entry Point with Fitness & Settings
 * SmartFit v3 - Ana Giriş Noktası (Fitness ve Ayarlar dahil)
 * 
 * Bu dosya uygulamanın ana JavaScript dosyasıdır.
 * Sayfa yönlendirme, tema yönetimi ve toast bildirimleri burada yönetilir.
 */

// ============================================================================
// MODÜL İMPORTLARI - Sayfa bileşenleri ve yardımcı fonksiyonlar
// ============================================================================
import { renderLoginPage, initLoginPage } from './pages/login.js';  // Giriş sayfası
import { renderRegisterPage, initRegisterPage } from './pages/register.js';  // Kayıt sayfası
import { renderDashboardPage, initDashboardPage } from './pages/dashboard.js';  // Kontrol paneli
import { renderChatPage, initChatPage } from './pages/chat.js';  // Sohbet/NLP sayfası
import { renderRecipesPage, initRecipesPage } from './pages/recipes.js';  // Tarifler sayfası
import { renderProfilePage, initProfilePage } from './pages/profile.js';  // Profil sayfası
import { renderFitnessPage, initFitnessPage } from './pages/fitness.js';  // Fitness sayfası
import { renderSettingsPage, initSettingsPage } from './pages/settings.js';  // Ayarlar sayfası
import { renderProgressPage, initProgressPage } from './pages/progress.js';  // İlerleme takibi sayfası
import { isLoggedIn, getLang, setLang } from './auth.js';  // Kimlik doğrulama yardımcıları
import { initTheme } from './components/navbar.js';  // Tema başlatma

// Toast konteyner referansı
let toastContainer = null;

// ============================================================================
// ROTA TANIMLARI - Sayfa yönlendirme haritası
// Her rota için render fonksiyonu, init fonksiyonu ve yetkilendirme gereksinimi
// ============================================================================
const routes = {
    '/login': { render: renderLoginPage, init: initLoginPage, requiresAuth: false },  // Giriş - Auth gerekmez
    '/register': { render: renderRegisterPage, init: initRegisterPage, requiresAuth: false },  // Kayıt - Auth gerekmez
    '/dashboard': { render: renderDashboardPage, init: initDashboardPage, requiresAuth: true },  // Panel - Auth gerekli
    '/chat': { render: renderChatPage, init: initChatPage, requiresAuth: true },  // Sohbet - Auth gerekli
    '/recipes': { render: renderRecipesPage, init: initRecipesPage, requiresAuth: true },  // Tarifler - Auth gerekli
    '/profile': { render: renderProfilePage, init: initProfilePage, requiresAuth: true },  // Profil - Auth gerekli
    '/fitness': { render: renderFitnessPage, init: initFitnessPage, requiresAuth: true },  // Fitness - Auth gerekli
    '/settings': { render: renderSettingsPage, init: initSettingsPage, requiresAuth: true },  // Ayarlar - Auth gerekli
    '/progress': { render: renderProgressPage, init: initProgressPage, requiresAuth: true }  // İlerleme - Auth gerekli
};

// ============================================================================
// YÖNLENDIRME FONKSİYONLARI
// ============================================================================

/**
 * Mevcut rotayı URL hash'inden al
 * Get current route from URL hash
 */
function getCurrentRoute() {
    const hash = window.location.hash.slice(1) || '/';  // # işaretini kaldır
    return hash === '/' ? '/login' : hash;  // Boşsa giriş sayfasına yönlendir
}

/**
 * Belirtilen yola git
 * Navigate to specified path
 */
function navigateTo(path) { window.location.hash = path; }

/**
 * Mevcut rotayı render et
 * Render current route
 */
function renderRoute() {
    const path = getCurrentRoute();  // Mevcut yolu al
    const route = routes[path];  // Rota bilgisini bul
    const app = document.getElementById('app');  // Ana konteyner

    if (!app) return;  // Konteyner yoksa çık
    if (!route) { navigateTo('/login'); return; }  // Geçersiz rota - giriş'e yönlendir

    // Yetkilendirme kontrolü - giriş yapmamışsa login'e yönlendir
    if (route.requiresAuth && !isLoggedIn()) { navigateTo('/login'); return; }

    // Zaten giriş yapmışsa ve login/register'daysa dashboard'a yönlendir
    if (!route.requiresAuth && isLoggedIn() && (path === '/login' || path === '/register')) { navigateTo('/dashboard'); return; }

    // Sayfayı render et
    const html = route.render();
    if (html) {
        app.innerHTML = html;  // HTML'i DOM'a ekle
        ensureToastContainer();  // Toast konteyner hazırla
        if (route.init) route.init();  // Sayfa başlatma fonksiyonunu çağır
        setupLangSwitcher();  // Dil değiştirici butonlarını ayarla
    }
}

/**
 * Dil değiştirici butonlarını ayarla
 * Setup language switcher buttons
 */
function setupLangSwitcher() {
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const lang = btn.dataset.lang;  // Butondan dil kodunu al (en/tr)
            setLang(lang);  // Dili kaydet
            renderRoute();  // Sayfayı yeniden render et
        });
    });
}

// ============================================================================
// TOAST BİLDİRİM SİSTEMİ
// ============================================================================

/**
 * Toast konteynerinin varlığını garantile
 * Ensure toast container exists
 */
function ensureToastContainer() {
    if (!document.getElementById('toast-container')) {
        toastContainer = document.createElement('div');
        toastContainer.id = 'toast-container';
        toastContainer.className = 'toast-container';
        document.body.appendChild(toastContainer);
    } else {
        toastContainer = document.getElementById('toast-container');
    }
}

/**
 * Toast bildirimi göster
 * Show toast notification
 * @param {string} message - Gösterilecek mesaj
 * @param {string} type - Tip: 'success', 'error', 'warning'
 */
export function showToast(message, type = 'success') {
    ensureToastContainer();
    const icons = { success: '✓', error: '✕', warning: '⚠' };  // Tip ikonları
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span class="toast-icon">${icons[type] || '✓'}</span><span class="toast-message">${message}</span><button class="toast-close">✕</button>`;
    toastContainer.appendChild(toast);

    // Kapatma butonu tıklaması
    toast.querySelector('.toast-close').addEventListener('click', () => toast.remove());

    // 5 saniye sonra otomatik kapat
    setTimeout(() => { if (toast.parentNode) toast.remove(); }, 5000);
}

// ============================================================================
// UYGULAMA BAŞLATMA
// ============================================================================

/**
 * Uygulamayı başlat
 * Initialize application
 */
function init() {
    // Kaydedilmiş temayı render'dan önce uygula
    // Apply saved theme before rendering
    initTheme();

    renderRoute();  // İlk sayfayı render et
    window.addEventListener('hashchange', renderRoute);  // URL değişikliklerini dinle
    window.showToast = showToast;  // Global erişim için
}

// DOM hazır olduğunda başlat
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();  // DOM zaten hazır
}

// ============================================================================
// DIŞA AKTARIMLAR
// ============================================================================
export { navigateTo };

