/**
 * SmartFit v4 - Dashboard with Diet Recommendation & Analytics
 */
import { dashboardAPI, waterAPI, mealsAPI, analyticsAPI } from '../api.js';
import { requireAuth, getUserId, getUserName, getLang } from '../auth.js';
import { t, getRandomQuote, getFitnessTips } from '../i18n.js';
import { getRecipePreview } from '../recipes.js';
import { showToast } from '../main.js';
import { renderNavbar, initNavbar } from '../components/navbar.js';
import { renderSidebar, initSidebar } from '../components/sidebar.js';

const API_BASE = '/api';

export function renderDashboardPage() {
    if (!requireAuth()) return '';
    const userName = getUserName() || 'User';
    const lang = getLang();
    const today = new Date().toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    const quote = getRandomQuote();
    const tips = getFitnessTips().slice(0, 3);
    const previewRecipes = getRecipePreview();

    return `
        <div class="app-layout">
            ${renderSidebar('dashboard')}
            <div class="main-content">
                ${renderNavbar('dashboard')}
                <main class="dashboard">
            <header class="dashboard-header">
                <h1 class="dashboard-welcome">${t('dashboard.hello')}, ${userName.split(' ')[0]}! 👋</h1>
                <p class="dashboard-date">${today}</p>
            </header>
            
            <!-- Motivation Card -->
            <div class="motivation-card">
                <p class="motivation-text">${quote}</p>
            </div>

            <!-- Diet Recommendation (loaded from profile) -->
            <div id="diet-recommendation-card" class="card" style="margin-bottom:1.5rem;display:none;">
                <div class="card-header">
                    <h2 class="card-title">🥗 ${t('dashboard.yourDiet')}</h2>
                    <a href="#/settings" class="btn btn-ghost">⚙️</a>
                </div>
                <div class="card-body" id="diet-recommendation-content"></div>
            </div>

            <!-- Stats -->
            <div class="stats-grid">
                <div class="stat-card calories"><div class="stat-icon">🔥</div><div class="stat-value" id="total-calories">0</div><div class="stat-label">${t('dashboard.caloriesTitle')}</div></div>
                <div class="stat-card water"><div class="stat-icon">💧</div><div class="stat-value" id="total-water">0 ml</div><div class="stat-label">${t('dashboard.waterTitle')}</div></div>
                <div class="stat-card meals"><div class="stat-icon">🍽️</div><div class="stat-value" id="total-meals">0</div><div class="stat-label">${t('dashboard.mealsTitle')}</div></div>
            </div>

            <!-- Analytics Insights -->
            <div class="card" id="analytics-card" style="margin-bottom: 1.5rem;">
                <div class="card-header">
                    <h2 class="card-title">📊 ${lang === 'tr' ? 'Günlük Analiz' : 'Daily Analytics'}</h2>
                </div>
                <div class="card-body" id="analytics-content">
                    <div class="insights-list" id="insights-list"></div>
                </div>
            </div>

            <!-- Fitness Tips -->
            <div class="card" style="margin-bottom: 1.5rem;">
                <div class="card-header">
                    <h2 class="card-title">${t('dashboard.fitnessTitle')}</h2>
                    <a href="#/fitness" class="btn btn-secondary">${t('dashboard.viewFitness')}</a>
                </div>
                <div class="card-body">
                    <div class="fitness-grid">
                        ${tips.map(tip => `<div class="fitness-tip"><div class="fitness-tip-icon">${tip.icon}</div><div class="fitness-tip-title">${tip.title}</div><div class="fitness-tip-desc">${tip.desc}</div></div>`).join('')}
                    </div>
                </div>
            </div>

            <!-- Meal Suggestions Preview -->
            <div class="card" style="margin-bottom: 1.5rem;">
                <div class="card-header">
                    <h2 class="card-title">${t('dashboard.mealSuggestions')}</h2>
                    <a href="#/recipes" class="btn btn-secondary">${t('dashboard.viewAllRecipes')}</a>
                </div>
                <div class="card-body">
                    <div class="recipe-preview-grid">
                        ${previewRecipes.map(r => `
                            <div class="recipe-preview-card" onclick="window.location.hash='#/recipes'">
                                <img src="${r.image}" alt="${lang === 'tr' ? r.nametr : r.name}" class="recipe-preview-img">
                                <div class="recipe-preview-content">
                                    <div class="recipe-preview-category">${t('dashboard.' + r.category)}</div>
                                    <div class="recipe-preview-name">${lang === 'tr' ? r.nametr : r.name}</div>
                                    <div class="recipe-preview-cal">${r.calories} ${t('common.cal')}</div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>

            <div class="grid-2">
                <!-- Today's Meals -->
                <div class="card">
                    <div class="card-header"><h2 class="card-title">🍎 ${t('dashboard.todaysMeals')}</h2><a href="#/chat" class="btn btn-secondary">${t('dashboard.addViaChat')}</a></div>
                    <div class="card-body"><div id="meals-list" class="meals-list"><div class="empty-state"><div class="empty-state-icon">🍽️</div><p class="empty-state-title">${t('dashboard.noMeals')}</p><p>${t('dashboard.useChatToLog')}</p></div></div></div>
                </div>
                <!-- Water Tracker -->
                <div class="card">
                    <div class="card-header"><h2 class="card-title">💧 ${t('dashboard.waterTracker')}</h2></div>
                    <div class="card-body">
                        <div class="water-tracker">
                            <div class="water-input-group"><input type="number" id="water-amount" class="form-input water-input" value="250" min="1" max="5000"><button id="add-water-btn" class="btn btn-primary">${t('dashboard.add')}</button></div>
                            <div class="water-quick-btns"><button class="water-quick-btn" data-amount="200">200ml</button><button class="water-quick-btn" data-amount="250">250ml</button><button class="water-quick-btn" data-amount="330">330ml</button><button class="water-quick-btn" data-amount="500">500ml</button></div>
                        </div>
                        <div id="water-logs" class="meals-list mt-6"></div>
                    </div>
                </div>
                    </div>
                </div>
            </main>
            </div>
        </div>
    `;
}

export function initDashboardPage() {
    const userId = getUserId();
    if (!userId) return;
    initNavbar(); // Use shared navbar initialization
    initSidebar(); // Initialize sidebar
    loadDashboardData(userId);
    loadDietRecommendation(userId);
    loadAnalytics(userId);
    setupWaterTracking(userId);
}

async function loadDietRecommendation(userId) {
    const card = document.getElementById('diet-recommendation-card');
    const content = document.getElementById('diet-recommendation-content');
    if (!card || !content) return;

    try {
        const response = await fetch(`${API_BASE}/profile/${userId}`);
        if (!response.ok) return; // No profile

        const profile = await response.json();
        if (profile.diet_recommendation) {
            // Parse markdown-style bold text
            let html = profile.diet_recommendation
                .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

            content.innerHTML = `
                <div class="diet-info">
                    <div class="diet-stats-mini">
                        <span class="diet-stat-mini">📊 BMI: <strong>${profile.bmi || '-'}</strong></span>
                        <span class="diet-stat-mini">🔥 ${profile.recommended_calories || '-'} cal/day</span>
                    </div>
                    <p class="diet-text">${html}</p>
                </div>
            `;
            card.style.display = 'block';
        }
    } catch (err) {
        console.log('No profile yet');
    }
}

async function loadDashboardData(userId) {
    try {
        const stats = await dashboardAPI.getStats(userId);
        document.getElementById('total-calories').textContent = Math.round(stats.total_calories_today);
        document.getElementById('total-water').textContent = stats.total_water_today + ' ml';
        document.getElementById('total-meals').textContent = stats.meals_today.length;
        renderMealsList(stats.meals_today);
        renderWaterLogs(stats.water_logs_today);
    } catch (err) { console.error(err); }
}

function renderMealsList(meals) {
    const container = document.getElementById('meals-list');
    if (!container) return;
    if (meals.length === 0) { container.innerHTML = `<div class="empty-state"><div class="empty-state-icon">🍽️</div><p class="empty-state-title">${t('dashboard.noMeals')}</p></div>`; return; }
    container.innerHTML = meals.map(m => {
        const time = new Date(m.timestamp).toLocaleTimeString(getLang() === 'tr' ? 'tr-TR' : 'en-US', { hour: '2-digit', minute: '2-digit' });
        return `<div class="meal-item"><div class="meal-info"><div class="meal-icon">🍴</div><div><div class="meal-name">${m.food_name}</div><div class="meal-time">${time}</div></div></div><div style="display:flex;align-items:center;gap:0.5rem;"><span class="meal-calories">${Math.round(m.calories)} cal</span><button class="meal-delete" data-delete-meal="${m.id}">✕</button></div></div>`;
    }).join('');
    container.querySelectorAll('[data-delete-meal]').forEach(btn => btn.addEventListener('click', async e => { await mealsAPI.delete(e.target.dataset.deleteMeal); loadDashboardData(getUserId()); }));
}

function renderWaterLogs(logs) {
    const container = document.getElementById('water-logs');
    if (!container) return;
    if (logs.length === 0) { container.innerHTML = '<p class="text-center" style="color:var(--text-medium);">-</p>'; return; }
    container.innerHTML = logs.slice(0, 5).map(l => {
        const time = new Date(l.timestamp).toLocaleTimeString(getLang() === 'tr' ? 'tr-TR' : 'en-US', { hour: '2-digit', minute: '2-digit' });
        return `<div class="meal-item"><div class="meal-info"><div class="meal-icon" style="background:#dbeafe;">💧</div><div><div class="meal-name">${l.ml} ml</div><div class="meal-time">${time}</div></div></div><button class="meal-delete" data-delete-water="${l.id}">✕</button></div>`;
    }).join('');
    container.querySelectorAll('[data-delete-water]').forEach(btn => btn.addEventListener('click', async e => { await waterAPI.delete(e.target.dataset.deleteWater); loadDashboardData(getUserId()); }));
}

function setupWaterTracking(userId) {
    const addBtn = document.getElementById('add-water-btn');
    const input = document.getElementById('water-amount');

    addBtn?.addEventListener('click', async () => {
        const ml = parseInt(input.value);
        if (ml > 0 && ml <= 5000) {
            try {
                await waterAPI.add(userId, ml);
                showToast(`+${ml}ml 💧`, 'success');
                loadDashboardData(userId);
            } catch (err) {
                console.error('Water add error:', err);
                showToast('Error adding water', 'error');
            }
        }
    });

    document.querySelectorAll('.water-quick-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
            const ml = parseInt(btn.dataset.amount);
            try {
                await waterAPI.add(userId, ml);
                showToast(`+${ml}ml 💧`, 'success');
                loadDashboardData(userId);
            } catch (err) {
                console.error('Water add error:', err);
                showToast('Error adding water', 'error');
            }
        });
    });
}

async function loadAnalytics(userId) {
    const lang = getLang();
    const insightsList = document.getElementById('insights-list');
    if (!insightsList) return;

    try {
        const analytics = await analyticsAPI.get(userId, lang);

        if (analytics.insights && analytics.insights.length > 0) {
            insightsList.innerHTML = analytics.insights.map(insight => `
                <div class="insight-item">${insight}</div>
            `).join('');
        } else {
            // Default insights when no data
            const defaultInsights = lang === 'tr'
                ? ['📝 Öğün kaydetmeye başlayın ve ilerlemenizi takip edin!', '💧 Düzenli su içmeyi unutmayın!']
                : ['📝 Start logging meals to track your progress!', '💧 Remember to drink water regularly!'];
            insightsList.innerHTML = defaultInsights.map(insight => `
                <div class="insight-item">${insight}</div>
            `).join('');
        }

        // Add weekly comparison if available
        if (analytics.calorie_change_vs_last_week !== null && analytics.calorie_change_vs_last_week !== undefined) {
            const changeText = analytics.calorie_change_vs_last_week < 0
                ? (lang === 'tr' ? `📉 Bu hafta %${Math.abs(analytics.calorie_change_vs_last_week).toFixed(0)} daha az kalori` : `📉 ${Math.abs(analytics.calorie_change_vs_last_week).toFixed(0)}% fewer calories this week`)
                : (lang === 'tr' ? `📈 Bu hafta %${analytics.calorie_change_vs_last_week.toFixed(0)} daha fazla kalori` : `📈 ${analytics.calorie_change_vs_last_week.toFixed(0)}% more calories this week`);

            if (!insightsList.innerHTML.includes(changeText)) {
                insightsList.innerHTML += `<div class="insight-item weekly-compare">${changeText}</div>`;
            }
        }
    } catch (err) {
        console.log('Analytics not available yet');
        const defaultMessage = lang === 'tr' ? '📊 Daha fazla veri için öğün ve su kaydedin' : '📊 Log meals and water to see analytics';
        insightsList.innerHTML = `<div class="insight-item">${defaultMessage}</div>`;
    }
}

