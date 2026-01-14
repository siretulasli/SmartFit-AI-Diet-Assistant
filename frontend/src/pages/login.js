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
                        <p>${t('auth.noAccount')} <a href="#/register">${t('auth.createOne')}</a></p>
                    </div>
                </div>
            </div>
        </div>
    `;
}

export function initLoginPage() {
    const form = document.getElementById('login-form');
    if (!form) return;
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
}
