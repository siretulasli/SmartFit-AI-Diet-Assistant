/**
 * SmartFit v3 - Main Entry Point with Fitness & Settings
 */
import { renderLoginPage, initLoginPage } from './pages/login.js';
import { renderRegisterPage, initRegisterPage } from './pages/register.js';
import { renderDashboardPage, initDashboardPage } from './pages/dashboard.js';
import { renderChatPage, initChatPage } from './pages/chat.js';
import { renderRecipesPage, initRecipesPage } from './pages/recipes.js';
import { renderProfilePage, initProfilePage } from './pages/profile.js';
import { renderFitnessPage, initFitnessPage } from './pages/fitness.js';
import { renderSettingsPage, initSettingsPage } from './pages/settings.js';
import { isLoggedIn, getLang, setLang } from './auth.js';

let toastContainer = null;

const routes = {
    '/login': { render: renderLoginPage, init: initLoginPage, requiresAuth: false },
    '/register': { render: renderRegisterPage, init: initRegisterPage, requiresAuth: false },
    '/dashboard': { render: renderDashboardPage, init: initDashboardPage, requiresAuth: true },
    '/chat': { render: renderChatPage, init: initChatPage, requiresAuth: true },
    '/recipes': { render: renderRecipesPage, init: initRecipesPage, requiresAuth: true },
    '/profile': { render: renderProfilePage, init: initProfilePage, requiresAuth: true },
    '/fitness': { render: renderFitnessPage, init: initFitnessPage, requiresAuth: true },
    '/settings': { render: renderSettingsPage, init: initSettingsPage, requiresAuth: true }
};

function getCurrentRoute() {
    const hash = window.location.hash.slice(1) || '/';
    return hash === '/' ? '/login' : hash;
}

function navigateTo(path) { window.location.hash = path; }

function renderRoute() {
    const path = getCurrentRoute();
    const route = routes[path];
    const app = document.getElementById('app');
    if (!app) return;
    if (!route) { navigateTo('/login'); return; }
    if (route.requiresAuth && !isLoggedIn()) { navigateTo('/login'); return; }
    if (!route.requiresAuth && isLoggedIn() && (path === '/login' || path === '/register')) { navigateTo('/dashboard'); return; }

    const html = route.render();
    if (html) {
        app.innerHTML = html;
        ensureToastContainer();
        if (route.init) route.init();
        setupLangSwitcher();
    }
}

function setupLangSwitcher() {
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const lang = btn.dataset.lang;
            setLang(lang);
            renderRoute();
        });
    });
}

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

export function showToast(message, type = 'success') {
    ensureToastContainer();
    const icons = { success: '✓', error: '✕', warning: '⚠' };
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<span class="toast-icon">${icons[type] || '✓'}</span><span class="toast-message">${message}</span><button class="toast-close">✕</button>`;
    toastContainer.appendChild(toast);
    toast.querySelector('.toast-close').addEventListener('click', () => toast.remove());
    setTimeout(() => { if (toast.parentNode) toast.remove(); }, 5000);
}

function init() {
    renderRoute();
    window.addEventListener('hashchange', renderRoute);
    window.showToast = showToast;
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

export { navigateTo };
