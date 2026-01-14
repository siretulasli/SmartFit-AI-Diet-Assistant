/**
 * SmartFit v2 - Login Page with i18n
 */
import { authAPI } from '../api.js';
import { saveUser, isLoggedIn, getLang } from '../auth.js';
import { t } from '../i18n.js';
import { showToast } from '../main.js';

export function renderLoginPage() {
    if (isLoggedIn()) { window.location.hash = '#/dashboard'; return ''; }
    const lang = getLang();
    return `
        <div class="auth-page">
            <div class="auth-container">
                <div class="auth-card">
                    <div class="auth-header">
                        <div class="auth-logo">
                            <div class="auth-logo-icon">🏋️</div>
                            <span class="auth-logo-text">SmartFit</span>
                        </div>
                        <h1 class="auth-title">${t('auth.welcomeBack')}</h1>
                        <p class="auth-subtitle">${t('auth.loginSubtitle')}</p>
                    </div>
                    <div class="lang-switch" style="justify-content: center; display: flex; margin-bottom: 1rem;">
                        <button class="lang-btn ${lang === 'en' ? 'active' : ''}" data-lang="en">🇺🇸 EN</button>
                        <button class="lang-btn ${lang === 'tr' ? 'active' : ''}" data-lang="tr">🇹🇷 TR</button>
                    </div>
                    <form id="login-form">
                        <div class="form-group">
                            <label class="form-label" for="email">${t('auth.email')}</label>
                            <input type="email" id="email" class="form-input" placeholder="you@example.com" required autocomplete="email">
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="password">${t('auth.password')}</label>
                            <input type="password" id="password" class="form-input" placeholder="••••••••" required autocomplete="current-password">
                        </div>
                        <div id="login-error" class="form-error hidden"></div>
                        <button type="submit" class="btn btn-primary btn-block btn-lg" id="login-btn">${t('auth.login')}</button>
                    </form>
                    <div class="auth-footer">
                        <p><a href="#" id="forgot-password-link" style="color: var(--primary);">${t('auth.forgotPassword')}</a></p>
                        <p>${t('auth.noAccount')} <a href="#/register">${t('auth.createOne')}</a></p>
                    </div>
                </div>
            </div>
        </div>
        
        <!-- Forgot Password Modal -->
        <div id="forgot-password-modal" class="modal-overlay hidden">
            <div class="modal" style="max-width: 400px;">
                <div class="modal-header" style="padding: 1rem; background: var(--primary);">
                    <h2 style="color: white; margin: 0;">🔑 ${t('auth.forgotPassword')}</h2>
                    <button class="modal-close" id="close-forgot-modal" style="color: white;" onclick="document.getElementById('forgot-password-modal').classList.add('hidden')">✕</button>
                </div>
                <div class="modal-body" style="padding: 1.5rem; text-align: center;">
                    <div style="font-size: 3rem; margin-bottom: 1rem;">📧</div>
                    <p style="color: var(--text-medium); margin-bottom: 1.5rem;">${t('auth.forgotPasswordInfo')}</p>
                    <button class="btn btn-primary btn-block" id="close-forgot-btn" onclick="document.getElementById('forgot-password-modal').classList.add('hidden')">${t('auth.close')}</button>
                </div>
            </div>
        </div>
    `;
}

export function initLoginPage() {
    const form = document.getElementById('login-form');
    if (!form) return;

    // Login form handler
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const errorDiv = document.getElementById('login-error');
        const btn = document.getElementById('login-btn');
        errorDiv.classList.add('hidden');
        if (!email || !password) { errorDiv.textContent = t('auth.fillAllFields'); errorDiv.classList.remove('hidden'); return; }
        btn.disabled = true; btn.textContent = '...';
        try {
            const user = await authAPI.login(email, password);
            saveUser(user);
            showToast(`${t('auth.welcomeBack')}, ${user.full_name}!`, 'success');
            window.location.hash = '#/dashboard';
        } catch (err) {
            errorDiv.textContent = t('auth.invalidCredentials'); errorDiv.classList.remove('hidden');
            btn.disabled = false; btn.textContent = t('auth.login');
        }
    });

    // Forgot password modal handlers
    const forgotLink = document.getElementById('forgot-password-link');
    const forgotModal = document.getElementById('forgot-password-modal');
    const closeModalBtn = document.getElementById('close-forgot-modal');
    const closeForgotBtn = document.getElementById('close-forgot-btn');

    const openModal = (e) => {
        e.preventDefault();
        forgotModal?.classList.remove('hidden');
    };

    const closeModal = () => {
        forgotModal?.classList.add('hidden');
    };

    forgotLink?.addEventListener('click', openModal);
    closeModalBtn?.addEventListener('click', closeModal);
    closeForgotBtn?.addEventListener('click', closeModal);
    forgotModal?.addEventListener('click', (e) => {
        if (e.target === forgotModal) closeModal();
    });
}

