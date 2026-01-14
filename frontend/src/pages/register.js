/**
 * SmartFit v2 - Register Page with i18n
 */
import { authAPI } from '../api.js';
import { saveUser, isLoggedIn, getLang } from '../auth.js';
import { t } from '../i18n.js';
import { showToast } from '../main.js';

export function renderRegisterPage() {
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
                        <h1 class="auth-title">${t('auth.createAccount')}</h1>
                        <p class="auth-subtitle">${t('auth.registerSubtitle')}</p>
                    </div>
                    <div class="lang-switch" style="justify-content: center; display: flex; margin-bottom: 1rem;">
                        <button class="lang-btn ${lang === 'en' ? 'active' : ''}" data-lang="en">🇺🇸 EN</button>
                        <button class="lang-btn ${lang === 'tr' ? 'active' : ''}" data-lang="tr">🇹🇷 TR</button>
                    </div>
                    <form id="register-form">
                        <div class="form-group">
                            <label class="form-label" for="fullName">${t('auth.fullName')}</label>
                            <input type="text" id="fullName" class="form-input" placeholder="John Doe" required minlength="2" autocomplete="name">
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="email">${t('auth.email')}</label>
                            <input type="email" id="email" class="form-input" placeholder="you@example.com" required autocomplete="email">
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="password">${t('auth.password')}</label>
                            <input type="password" id="password" class="form-input" placeholder="••••••••" required minlength="6" autocomplete="new-password">
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="confirmPassword">${t('auth.confirmPassword')}</label>
                            <input type="password" id="confirmPassword" class="form-input" placeholder="••••••••" required minlength="6" autocomplete="new-password">
                        </div>
                        <div id="register-error" class="form-error hidden"></div>
                        <button type="submit" class="btn btn-primary btn-block btn-lg" id="register-btn">${t('auth.createAccount')}</button>
                    </form>
                    <div class="auth-footer">
                        <p>${t('auth.hasAccount')} <a href="#/login">${t('auth.signIn')}</a></p>
                    </div>
                </div>
            </div>
        </div>
    `;
}

export function initRegisterPage() {
    const form = document.getElementById('register-form');
    if (!form) return;
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fullName = document.getElementById('fullName').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value.trim();
        const confirmPassword = document.getElementById('confirmPassword').value.trim();
        const errorDiv = document.getElementById('register-error');
        const btn = document.getElementById('register-btn');
        errorDiv.classList.add('hidden');
        if (!fullName || !email || !password || !confirmPassword) { errorDiv.textContent = t('auth.fillAllFields'); errorDiv.classList.remove('hidden'); return; }
        if (password !== confirmPassword) { errorDiv.textContent = t('auth.passwordsDoNotMatch'); errorDiv.classList.remove('hidden'); return; }
        btn.disabled = true; btn.textContent = '...';
        try {
            const user = await authAPI.register(fullName, email, password);
            saveUser(user);
            showToast(t('auth.accountCreated'), 'success');
            window.location.hash = '#/profile';
        } catch (err) {
            errorDiv.textContent = err.message || t('auth.emailExists'); errorDiv.classList.remove('hidden');
            btn.disabled = false; btn.textContent = t('auth.createAccount');
        }
    });
}
