/**
 * SmartFit v3 - Settings/Profile Page
 * View and edit user health profile
 */
import { requireAuth, getUserId, getUserName, logout, getLang } from '../auth.js';
import { t } from '../i18n.js';
import { showToast } from '../main.js';
import { renderNavbar, initNavbar } from '../components/navbar.js';
import { renderSidebar, initSidebar } from '../components/sidebar.js';
import { authAPI } from '../api.js';

const API_BASE = '/api';

export function renderSettingsPage() {
    if (!requireAuth()) return '';
    const userName = getUserName() || 'User';
    const lang = getLang();

    return `
        <div class="app-layout">
            ${renderSidebar('settings')}
            <div class="main-content">
                ${renderNavbar('settings')}
                <main class="settings-page">
            <header class="settings-header">
                <h1 class="settings-title">⚙️ ${t('settings.title')}</h1>
                <p class="settings-subtitle">${t('settings.subtitle')}</p>
            </header>
            
            <div class="settings-container">
                <!-- Profile Card -->
                <div class="card" id="profile-card">
                    <div class="card-header">
                        <h2 class="card-title">👤 ${t('settings.profileInfo')}</h2>
                    </div>
                    <div class="card-body" id="profile-content">
                        <div class="loading-spinner">⏳ ${t('common.loading')}...</div>
                    </div>
                </div>
                
                <!-- Diet Recommendation Card -->
                <div class="card" id="diet-card" style="margin-top:1.5rem;">
                    <div class="card-header">
                        <h2 class="card-title">🥗 ${t('settings.dietRecommendation')}</h2>
                    </div>
                    <div class="card-body" id="diet-content">
                        <div class="loading-spinner">⏳ ${t('common.loading')}...</div>
                    </div>
                </div>
                
                <!-- Password Change Card -->
                <div class="card" id="password-card" style="margin-top:1.5rem;">
                    <div class="card-header">
                        <h2 class="card-title">🔐 ${t('settings.changePassword')}</h2>
                    </div>
                    <div class="card-body">
                        <form id="password-change-form">
                            <div class="form-group">
                                <label class="form-label">${t('settings.currentPassword')}</label>
                                <input type="password" id="current-password" class="form-input" required>
                            </div>
                            <div class="form-group">
                                <label class="form-label">${t('settings.newPassword')}</label>
                                <input type="password" id="new-password" class="form-input" minlength="6" required>
                            </div>
                            <div class="form-group">
                                <label class="form-label">${t('settings.confirmNewPassword')}</label>
                                <input type="password" id="confirm-password" class="form-input" minlength="6" required>
                            </div>
                            <div id="password-error" class="form-error hidden"></div>
                            <button type="submit" class="btn btn-primary btn-block" id="change-password-btn">${t('settings.changePassword')}</button>
                        </form>
                    </div>
                </div>
            </div>
                </main>
            </div>
        </div>
        
        <!-- Edit Profile Modal -->
        <div id="edit-modal" class="modal-overlay hidden"></div>
    `;
}

export function initSettingsPage() {
    const userId = getUserId();
    if (!userId) return;

    initNavbar();
    initSidebar();

    loadProfile(userId);
    initPasswordChange(userId);

    document.getElementById('edit-modal')?.addEventListener('click', e => {
        if (e.target.id === 'edit-modal') closeEditModal();
    });
}

async function loadProfile(userId) {
    const lang = getLang();
    const profileContent = document.getElementById('profile-content');
    const dietContent = document.getElementById('diet-content');

    try {
        const response = await fetch(`${API_BASE}/profile/${userId}`);

        if (response.status === 404) {
            // No profile yet
            profileContent.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">📋</div>
                    <p class="empty-state-title">${t('settings.noProfile')}</p>
                    <a href="#/profile" class="btn btn-primary">${t('settings.completeProfile')}</a>
                </div>
            `;
            dietContent.innerHTML = `<p class="text-center" style="color:var(--text-medium);">${t('settings.completeProfileFirst')}</p>`;
            return;
        }

        if (!response.ok) throw new Error('Failed to load profile');

        const profile = await response.json();

        // Render profile info
        profileContent.innerHTML = `
            <div class="profile-grid">
                <div class="profile-item">
                    <span class="profile-label">📏 ${t('profile.height')}</span>
                    <span class="profile-value">${profile.height || '-'} cm</span>
                </div>
                <div class="profile-item">
                    <span class="profile-label">⚖️ ${t('profile.weight')}</span>
                    <span class="profile-value">${profile.weight || '-'} kg</span>
                </div>
                <div class="profile-item">
                    <span class="profile-label">🎂 ${t('profile.age')}</span>
                    <span class="profile-value">${profile.age || '-'}</span>
                </div>
                <div class="profile-item">
                    <span class="profile-label">👤 ${t('profile.gender')}</span>
                    <span class="profile-value">${translateGender(profile.gender, lang)}</span>
                </div>
                <div class="profile-item">
                    <span class="profile-label">🏃 ${t('profile.activity')}</span>
                    <span class="profile-value">${translateActivity(profile.activity_level, lang)}</span>
                </div>
                <div class="profile-item">
                    <span class="profile-label">🚬 ${t('profile.smoking')}</span>
                    <span class="profile-value">${profile.smoking ? (lang === 'tr' ? 'Evet' : 'Yes') : (lang === 'tr' ? 'Hayır' : 'No')}</span>
                </div>
                <div class="profile-item">
                    <span class="profile-label">🎯 ${t('profile.goal')}</span>
                    <span class="profile-value">${translateGoal(profile.goal, lang)}</span>
                </div>
                <div class="profile-item">
                    <span class="profile-label">🥗 ${t('profile.dietType')}</span>
                    <span class="profile-value">${translateDietType(profile.diet_type, lang)}</span>
                </div>
            </div>
            ${profile.medications ? `<div class="profile-extra"><strong>💊 ${t('profile.medications')}:</strong> ${profile.medications}</div>` : ''}
            ${profile.health_conditions ? `<div class="profile-extra"><strong>⚕️ ${t('profile.conditions')}:</strong> ${profile.health_conditions}</div>` : ''}
            <button class="btn btn-primary btn-block" id="edit-profile-btn" style="margin-top:1.5rem;">✏️ ${t('settings.editProfile')}</button>
        `;

        // Render diet recommendation
        dietContent.innerHTML = `
            <div class="diet-recommendation">
                <div class="diet-stats">
                    <div class="diet-stat">
                        <div class="diet-stat-value">${profile.bmi || '-'}</div>
                        <div class="diet-stat-label">BMI</div>
                    </div>
                    <div class="diet-stat">
                        <div class="diet-stat-value">${translateBmiCategory(profile.bmi_category, lang)}</div>
                        <div class="diet-stat-label">${t('settings.bmiCategory')}</div>
                    </div>
                    <div class="diet-stat">
                        <div class="diet-stat-value">${profile.recommended_calories || '-'}</div>
                        <div class="diet-stat-label">${t('settings.dailyCalories')}</div>
                    </div>
                </div>
                <div class="diet-explanation">
                    <h4>📋 ${t('settings.recommendation')}</h4>
                    <p>${profile.diet_recommendation || t('settings.noDietRec')}</p>
                </div>
            </div>
        `;

        // Edit button handler
        document.getElementById('edit-profile-btn')?.addEventListener('click', () => openEditModal(profile));

    } catch (err) {
        console.error(err);
        profileContent.innerHTML = `<p class="text-center" style="color:var(--error);">Failed to load profile</p>`;
    }
}

function openEditModal(profile) {
    const lang = getLang();
    const modal = document.getElementById('edit-modal');

    modal.innerHTML = `
        <div class="modal" style="max-width:500px;">
            <div class="modal-header" style="padding:1rem;background:var(--primary);">
                <h2 style="color:white;margin:0;">✏️ ${t('settings.editProfile')}</h2>
                <button class="modal-close" style="color:white;">✕</button>
            </div>
            <div class="modal-body">
                <form id="edit-profile-form">
                    <div class="grid-2" style="gap:1rem;">
                        <div class="form-group">
                            <label class="form-label">${t('profile.height')} (cm)</label>
                            <input type="number" id="edit-height" class="form-input" value="${profile.height || ''}" min="100" max="250">
                        </div>
                        <div class="form-group">
                            <label class="form-label">${t('profile.weight')} (kg)</label>
                            <input type="number" id="edit-weight" class="form-input" value="${profile.weight || ''}" min="30" max="300">
                        </div>
                        <div class="form-group">
                            <label class="form-label">${t('profile.age')}</label>
                            <input type="number" id="edit-age" class="form-input" value="${profile.age || ''}" min="10" max="120">
                        </div>
                        <div class="form-group">
                            <label class="form-label">${t('profile.gender')}</label>
                            <select id="edit-gender" class="form-input">
                                <option value="male" ${profile.gender === 'male' ? 'selected' : ''}>${lang === 'tr' ? 'Erkek' : 'Male'}</option>
                                <option value="female" ${profile.gender === 'female' ? 'selected' : ''}>${lang === 'tr' ? 'Kadın' : 'Female'}</option>
                                <option value="other" ${profile.gender === 'other' ? 'selected' : ''}>${lang === 'tr' ? 'Diğer' : 'Other'}</option>
                            </select>
                        </div>
                    </div>
                    <div class="form-group">
                        <label class="form-label">${t('profile.activity')}</label>
                        <select id="edit-activity" class="form-input">
                            <option value="sedentary" ${profile.activity_level === 'sedentary' ? 'selected' : ''}>${lang === 'tr' ? 'Hareketsiz' : 'Sedentary'}</option>
                            <option value="light" ${profile.activity_level === 'light' ? 'selected' : ''}>${lang === 'tr' ? 'Hafif' : 'Light'}</option>
                            <option value="moderate" ${profile.activity_level === 'moderate' ? 'selected' : ''}>${lang === 'tr' ? 'Orta' : 'Moderate'}</option>
                            <option value="active" ${profile.activity_level === 'active' ? 'selected' : ''}>${lang === 'tr' ? 'Aktif' : 'Active'}</option>
                            <option value="very_active" ${profile.activity_level === 'very_active' ? 'selected' : ''}>${lang === 'tr' ? 'Çok Aktif' : 'Very Active'}</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label class="form-label">${t('profile.goal')}</label>
                        <select id="edit-goal" class="form-input">
                            <option value="maintain" ${profile.goal === 'maintain' ? 'selected' : ''}>${lang === 'tr' ? 'Korumak' : 'Maintain'}</option>
                            <option value="lose_weight" ${profile.goal === 'lose_weight' ? 'selected' : ''}>${lang === 'tr' ? 'Kilo Vermek' : 'Lose Weight'}</option>
                            <option value="gain_muscle" ${profile.goal === 'gain_muscle' ? 'selected' : ''}>${lang === 'tr' ? 'Kas Kazanmak' : 'Gain Muscle'}</option>
                        </select>
                    </div>
                    <div class="form-group" style="display:flex;align-items:center;gap:0.5rem;">
                        <input type="checkbox" id="edit-smoking" ${profile.smoking ? 'checked' : ''}>
                        <label for="edit-smoking">${t('profile.smoking')}</label>
                    </div>
                    <button type="submit" class="btn btn-primary btn-block" id="save-profile-btn">${t('settings.saveChanges')}</button>
                </form>
            </div>
        </div>
    `;

    modal.classList.remove('hidden');
    modal.querySelector('.modal-close')?.addEventListener('click', closeEditModal);

    document.getElementById('edit-profile-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        await saveProfile();
    });
}

async function saveProfile() {
    const userId = getUserId();
    const btn = document.getElementById('save-profile-btn');
    btn.disabled = true;
    btn.textContent = '...';

    const data = {
        height: parseFloat(document.getElementById('edit-height').value) || null,
        weight: parseFloat(document.getElementById('edit-weight').value) || null,
        age: parseInt(document.getElementById('edit-age').value) || null,
        gender: document.getElementById('edit-gender').value,
        activity_level: document.getElementById('edit-activity').value,
        goal: document.getElementById('edit-goal').value,
        smoking: document.getElementById('edit-smoking').checked
    };

    try {
        const response = await fetch(`${API_BASE}/profile/${userId}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        if (!response.ok) throw new Error('Failed to save');

        showToast(t('settings.profileUpdated'), 'success');
        closeEditModal();
        loadProfile(userId);
    } catch (err) {
        showToast('Error saving profile', 'error');
        btn.disabled = false;
        btn.textContent = t('settings.saveChanges');
    }
}

function initPasswordChange(userId) {
    const form = document.getElementById('password-change-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const currentPassword = document.getElementById('current-password').value;
        const newPassword = document.getElementById('new-password').value;
        const confirmPassword = document.getElementById('confirm-password').value;
        const errorDiv = document.getElementById('password-error');
        const btn = document.getElementById('change-password-btn');

        errorDiv.classList.add('hidden');

        if (newPassword !== confirmPassword) {
            errorDiv.textContent = t('settings.passwordsDoNotMatch');
            errorDiv.classList.remove('hidden');
            return;
        }

        btn.disabled = true;
        btn.textContent = '...';

        try {
            await authAPI.changePassword(userId, currentPassword, newPassword);
            showToast(t('settings.passwordChanged'), 'success');
            form.reset();
        } catch (err) {
            console.error(err);
            errorDiv.textContent = err.message === 'Current password is incorrect' ?
                t('settings.wrongPassword') : t('common.error');
            errorDiv.classList.remove('hidden');
        } finally {
            btn.disabled = false;
            btn.textContent = t('settings.changePassword');
        }
    });
}

function closeEditModal() {
    document.getElementById('edit-modal')?.classList.add('hidden');
}

// Translation helpers
function translateGender(g, lang) {
    const map = { male: { en: 'Male', tr: 'Erkek' }, female: { en: 'Female', tr: 'Kadın' }, other: { en: 'Other', tr: 'Diğer' } };
    return map[g]?.[lang] || g || '-';
}

function translateActivity(a, lang) {
    const map = { sedentary: { en: 'Sedentary', tr: 'Hareketsiz' }, light: { en: 'Light', tr: 'Hafif' }, moderate: { en: 'Moderate', tr: 'Orta' }, active: { en: 'Active', tr: 'Aktif' }, very_active: { en: 'Very Active', tr: 'Çok Aktif' } };
    return map[a]?.[lang] || a || '-';
}

function translateGoal(g, lang) {
    const map = { maintain: { en: 'Maintain', tr: 'Korumak' }, lose_weight: { en: 'Lose Weight', tr: 'Kilo Vermek' }, gain_muscle: { en: 'Gain Muscle', tr: 'Kas Kazanmak' }, healthy_eating: { en: 'Healthy Eating', tr: 'Sağlıklı Beslenme' } };
    return map[g]?.[lang] || g || '-';
}

function translateDietType(d, lang) {
    const map = { normal: { en: 'Normal', tr: 'Normal' }, vegetarian: { en: 'Vegetarian', tr: 'Vejetaryen' }, vegan: { en: 'Vegan', tr: 'Vegan' }, keto: { en: 'Keto', tr: 'Ketojenik' }, mediterranean: { en: 'Mediterranean', tr: 'Akdeniz' } };
    return map[d]?.[lang] || d || '-';
}

function translateBmiCategory(c, lang) {
    const map = { underweight: { en: 'Underweight', tr: 'Zayıf' }, normal: { en: 'Normal', tr: 'Normal' }, overweight: { en: 'Overweight', tr: 'Fazla Kilolu' }, obese: { en: 'Obese', tr: 'Obez' } };
    return map[c]?.[lang] || c || '-';
}
