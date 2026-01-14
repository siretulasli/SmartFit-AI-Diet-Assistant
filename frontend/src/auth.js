/**
 * SmartFit v2 - Auth Module with Language Support
 * SmartFit v2 - Kimlik Doğrulama Modülü (Dil Desteği ile)
 * 
 * Bu modül kullanıcı oturum yönetimi için localStorage kullanır.
 * Giriş durumu, kullanıcı bilgileri ve dil tercihi burada yönetilir.
 */

// ============================================================================
// MODÜL İMPORTLARI
// ============================================================================
import { t, getLang as getI18nLang, setLang as setI18nLang } from './i18n.js';  // Çoklu dil desteği

// LocalStorage anahtarı - kullanıcı verisi için
const STORAGE_KEY = 'smartfit_user';

// ============================================================================
// KULLANICI YÖNETİM FONKSİYONLARI
// ============================================================================

/**
 * Mevcut kullanıcıyı localStorage'dan al
 * Get current user from localStorage
 */
export function getCurrentUser() {
    try {
        const userData = localStorage.getItem(STORAGE_KEY);
        return userData ? JSON.parse(userData) : null;  // JSON olarak parse et veya null döndür
    } catch (e) { return null; }
}

/**
 * Kullanıcıyı localStorage'a kaydet
 * Save user to localStorage
 */
export function saveUser(user) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(user)); } catch (e) { }
}

/**
 * Kullanıcıyı localStorage'dan sil (çıkış için)
 * Remove user from localStorage (for logout)
 */
export function removeUser() {
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) { }
}

// ============================================================================
// YARDIMCI FONKSİYONLAR
// ============================================================================

/**
 * Kullanıcı giriş yapmış mı kontrol et
 * Check if user is logged in
 */
export function isLoggedIn() { return getCurrentUser() !== null; }

/**
 * Kullanıcı ID'sini al
 * Get user ID
 */
export function getUserId() { const u = getCurrentUser(); return u ? u.id : null; }

/**
 * Kullanıcı adını al
 * Get user full name
 */
export function getUserName() { const u = getCurrentUser(); return u ? u.full_name : null; }

/**
 * Çıkış yap - kullanıcı verisini sil ve login sayfasına yönlendir
 * Logout - remove user data and redirect to login page
 */
export function logout() {
    removeUser();
    window.location.hash = '#/login';
}

/**
 * Yetkilendirme gerektir - giriş yapmamışsa login'e yönlendir
 * Require authentication - redirect to login if not logged in
 */
export function requireAuth() {
    if (!isLoggedIn()) { window.location.hash = '#/login'; return false; }
    return true;
}

// ============================================================================
// DİL FONKSİYONLARI
// ============================================================================

/**
 * Mevcut dili al (i18n modülünden)
 * Get current language
 */
export function getLang() { return getI18nLang(); }

/**
 * Dili değiştir (i18n modülü aracılığıyla)
 * Set language
 */
export function setLang(lang) { return setI18nLang(lang); }

// ============================================================================
// VARSAYILAN DIŞA AKTARIM
// ============================================================================
export default { getCurrentUser, saveUser, removeUser, isLoggedIn, getUserId, getUserName, logout, requireAuth, getLang, setLang };

