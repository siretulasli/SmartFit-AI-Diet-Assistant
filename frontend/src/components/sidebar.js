/**
 * SmartFit v4 - Sidebar Component
 * Collapsible sidebar with navigation and quick actions
 */
import { getUserName, getLang, getUserId } from '../auth.js';
import { t } from '../i18n.js';

let sidebarCollapsed = localStorage.getItem('sidebarCollapsed') === 'true';

/**
 * Render the sidebar
 * @param {string} activePage - Current page identifier
 * @returns {string} HTML string for sidebar
 */
export function renderSidebar(activePage = 'dashboard') {
    const userName = getUserName() || 'User';
    const lang = getLang();

    const navItems = [
        { id: 'dashboard', href: '#/dashboard', label: t('nav.dashboard'), icon: '📊' },
        { id: 'chat', href: '#/chat', label: t('nav.chat'), icon: '💬' },
        { id: 'recipes', href: '#/recipes', label: t('nav.recipes'), icon: '🍽️' },
        { id: 'fitness', href: '#/fitness', label: t('nav.fitness'), icon: '💪' },
        { id: 'profile', href: '#/profile', label: t('nav.profile'), icon: '👤' },
        { id: 'progress', href: '#/progress', label: t('nav.progress'), icon: '📈' },
        { id: 'settings', href: '#/settings', label: t('nav.settings'), icon: '⚙️' },
    ];

    const quickActions = [
        { id: 'quick-water', label: lang === 'tr' ? 'Su Ekle' : 'Add Water', icon: '💧', action: 'addWater' },
        { id: 'quick-meal', label: lang === 'tr' ? 'Yemek Kaydet' : 'Log Meal', icon: '🍽️', action: 'goToChat' },
        { id: 'quick-workout', label: lang === 'tr' ? 'Antrenman' : 'Workout', icon: '🏋️', action: 'goToFitness' },
    ];

    const navLinks = navItems.map(item =>
        `<a href="${item.href}" class="sidebar-nav-item ${activePage === item.id ? 'active' : ''}" title="${item.label}">
            <span class="sidebar-icon">${item.icon}</span>
            <span class="sidebar-label">${item.label}</span>
        </a>`
    ).join('');

    const quickActionButtons = quickActions.map(item =>
        `<button class="sidebar-quick-action" onclick="window.sidebarQuickAction('${item.action}')" title="${item.label}">
            <span class="sidebar-icon">${item.icon}</span>
            <span class="sidebar-label">${item.label}</span>
        </button>`
    ).join('');

    return `
        <aside class="sidebar ${sidebarCollapsed ? 'collapsed' : ''}" id="sidebar">
            <div class="sidebar-header">
                <a href="#/dashboard" class="sidebar-brand">
                    <span class="sidebar-logo">🏋️</span>
                    <span class="sidebar-title">SmartFit</span>
                </a>
                <button class="sidebar-toggle" id="sidebar-toggle" title="${lang === 'tr' ? 'Kenar çubuğunu değiştir' : 'Toggle sidebar'}">
                    <span class="toggle-icon">◀</span>
                </button>
            </div>

            <nav class="sidebar-nav">
                <div class="sidebar-section">
                    <div class="sidebar-section-title">${lang === 'tr' ? 'Menü' : 'Menu'}</div>
                    ${navLinks}
                </div>
            </nav>

            <div class="sidebar-quick-actions">
                <div class="sidebar-section-title">${lang === 'tr' ? 'Hızlı İşlemler' : 'Quick Actions'}</div>
                ${quickActionButtons}
            </div>

            <div class="sidebar-footer">
                <div class="sidebar-user">
                    <div class="sidebar-user-avatar">${userName.charAt(0).toUpperCase()}</div>
                    <div class="sidebar-user-info">
                        <span class="sidebar-user-name">${userName}</span>
                        <span class="sidebar-user-role">${lang === 'tr' ? 'Premium Üye' : 'Premium Member'}</span>
                    </div>
                </div>
            </div>
        </aside>
    `;
}

/**
 * Initialize sidebar event listeners
 */
export function initSidebar() {
    const sidebar = document.getElementById('sidebar');
    const toggleBtn = document.getElementById('sidebar-toggle');

    // Toggle sidebar
    toggleBtn?.addEventListener('click', () => {
        sidebarCollapsed = !sidebarCollapsed;
        sidebar?.classList.toggle('collapsed', sidebarCollapsed);
        localStorage.setItem('sidebarCollapsed', sidebarCollapsed);

        // Update toggle icon
        const icon = toggleBtn.querySelector('.toggle-icon');
        if (icon) {
            icon.textContent = sidebarCollapsed ? '▶' : '◀';
        }
    });

    // Set up global quick action handler
    window.sidebarQuickAction = async (action) => {
        const lang = localStorage.getItem('smartfit_lang') || 'en';

        switch (action) {
            case 'addWater':
                const userId = getUserId();
                if (userId) {
                    try {
                        const response = await fetch(`/api/water/${userId}`, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ ml: 250 })
                        });
                        if (response.ok) {
                            // Show toast notification using the global showToast
                            if (window.showToast) {
                                const msg = lang === 'tr' ? '250ml su eklendi!' : '250ml water added!';
                                window.showToast(msg, 'success');
                            }

                            // Refresh dashboard if on that page
                            if (window.location.hash === '#/dashboard' || window.location.hash === '') {
                                window.location.reload();
                            }
                        }
                    } catch (e) {
                        console.error('Failed to add water:', e);
                    }
                }
                break;
            case 'goToChat':
                window.location.hash = '#/chat';
                break;
            case 'goToFitness':
                window.location.hash = '#/fitness';
                break;
        }
    };
}

