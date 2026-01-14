/**
 * SmartFit v4 - Shared Navbar Component
 * Global navigation bar used across all pages
 * Fixes the disappearing menu items bug
 */
import { getUserName, getLang, logout } from '../auth.js';
import { t, setLang } from '../i18n.js';
import { showToast } from '../main.js';

/**
 * Render the global navbar
 * @param {string} activePage - Current page identifier ('dashboard', 'chat', 'recipes', 'fitness', 'profile', 'settings', 'progress', 'simulation')
 * @returns {string} HTML string for navbar
 */
export function renderNavbar(activePage = 'dashboard') {
    const userName = getUserName() || 'User';
    const lang = getLang();

    const navItems = [
        { id: 'dashboard', href: '#/dashboard', label: t('nav.dashboard'), icon: '📊' },
        { id: 'chat', href: '#/chat', label: t('nav.chat'), icon: '💬' },
        { id: 'recipes', href: '#/recipes', label: t('nav.recipes'), icon: '🍽️' },
        { id: 'fitness', href: '#/fitness', label: t('nav.fitness'), icon: '💪' },
        { id: 'profile', href: '#/profile', label: t('nav.profile'), icon: '👤' },
        { id: 'progress', href: '#/progress', label: t('nav.progress'), icon: '📈' },
    ];

    const navLinks = navItems.map(item =>
        `<a href="${item.href}" class="nav-link ${activePage === item.id ? 'active' : ''}">${item.icon} ${item.label}</a>`
    ).join('');

    return `
        <nav class="navbar">
            <div class="navbar-container">
                <a href="#/dashboard" class="navbar-brand">
                    <div class="navbar-logo">🏋️</div>
                    <span class="navbar-title">SmartFit</span>
                </a>
                <div class="navbar-nav">
                    ${navLinks}
                </div>
                <div class="navbar-user">
                    <div class="lang-switch">
                        <button class="lang-btn ${lang === 'en' ? 'active' : ''}" data-lang="en">EN</button>
                        <button class="lang-btn ${lang === 'tr' ? 'active' : ''}" data-lang="tr">TR</button>
                    </div>
                    <a href="#/settings" class="btn btn-ghost" title="${t('nav.settings')}">⚙️</a>
                    <span class="user-name">${userName}</span>
                    <div class="user-avatar">${userName.charAt(0).toUpperCase()}</div>
                    <button id="logout-btn" class="btn btn-ghost">${t('nav.logout')}</button>
                </div>
            </div>
        </nav>
    `;
}

/**
 * Initialize navbar event listeners
 * Call this after rendering the navbar
 */
export function initNavbar() {
    // Logout handler
    document.getElementById('logout-btn')?.addEventListener('click', () => {
        logout();
        showToast('Logged out', 'success');
    });

    // Language switch handlers
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            setLang(btn.dataset.lang);
            window.location.reload();
        });
    });
}
