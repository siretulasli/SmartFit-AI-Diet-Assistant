/**
 * SmartFit v2 - Auth Module with Language Support
 */
import { t, getLang as getI18nLang, setLang as setI18nLang } from './i18n.js';

const STORAGE_KEY = 'smartfit_user';

export function getCurrentUser() {
    try {
        const userData = localStorage.getItem(STORAGE_KEY);
        return userData ? JSON.parse(userData) : null;
    } catch (e) { return null; }
}

export function saveUser(user) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(user)); } catch (e) { }
}

export function removeUser() {
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) { }
}

export function isLoggedIn() { return getCurrentUser() !== null; }
export function getUserId() { const u = getCurrentUser(); return u ? u.id : null; }
export function getUserName() { const u = getCurrentUser(); return u ? u.full_name : null; }

export function logout() {
    removeUser();
    window.location.hash = '#/login';
}

export function requireAuth() {
    if (!isLoggedIn()) { window.location.hash = '#/login'; return false; }
    return true;
}

export function getLang() { return getI18nLang(); }
export function setLang(lang) { return setI18nLang(lang); }

export default { getCurrentUser, saveUser, removeUser, isLoggedIn, getUserId, getUserName, logout, requireAuth, getLang, setLang };
