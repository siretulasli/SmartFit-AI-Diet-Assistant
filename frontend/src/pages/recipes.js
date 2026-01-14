/**
 * SmartFit v4 - Diet Recipes Page
 */
import { requireAuth, getLang } from '../auth.js';
import { t } from '../i18n.js';
import { recipes, getRecipesByCategory } from '../recipes.js';
import { renderNavbar, initNavbar } from '../components/navbar.js';
import { renderSidebar, initSidebar } from '../components/sidebar.js';

let currentCategory = 'all';
let selectedRecipe = null;

export function renderRecipesPage() {
    if (!requireAuth()) return '';
    const lang = getLang();
    return `
        <div class="app-layout">
            ${renderSidebar('recipes')}
            <div class="main-content">
                ${renderNavbar('recipes')}
                <main class="recipes-page">
            <header class="recipes-header">
                <h1 class="recipes-title">${t('recipes.title')}</h1>
                <p class="recipes-subtitle">${t('recipes.subtitle')}</p>
            </header>
            <div class="recipes-categories">
                <button class="category-btn active" data-category="all">${t('recipes.all')}</button>
                <button class="category-btn" data-category="breakfast">${t('recipes.breakfast')}</button>
                <button class="category-btn" data-category="lunch">${t('recipes.lunch')}</button>
                <button class="category-btn" data-category="dinner">${t('recipes.dinner')}</button>
                <button class="category-btn" data-category="dessert">${t('recipes.dessert')}</button>
            </div>
            <div id="recipes-grid" class="recipes-grid"></div>
                </main>
            </div>
        </div>
        <div id="recipe-modal" class="modal-overlay hidden"></div>
    `;
}

export function initRecipesPage() {
    initNavbar();
    initSidebar();
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentCategory = btn.dataset.category;
            renderRecipes();
        });
    });
    renderRecipes();
    document.getElementById('recipe-modal')?.addEventListener('click', e => {
        if (e.target.id === 'recipe-modal' || e.target.classList.contains('modal-close')) {
            closeModal();
        }
    });
}

function renderRecipes() {
    const lang = getLang();
    const filteredRecipes = getRecipesByCategory(currentCategory);
    const container = document.getElementById('recipes-grid');
    if (!container) return;
    container.innerHTML = filteredRecipes.map(r => `
        <div class="recipe-card" data-recipe-id="${r.id}">
            <img src="${r.image}" alt="${lang === 'tr' ? r.nametr : r.name}" class="recipe-img">
            <div class="recipe-content">
                <div class="recipe-category">${t('recipes.' + r.category)}</div>
                <div class="recipe-name">${lang === 'tr' ? r.nametr : r.name}</div>
                <div class="recipe-desc">${lang === 'tr' ? r.descriptionTr : r.description}</div>
                <div class="recipe-meta">
                    <span class="recipe-cal">🔥 ${r.calories} ${t('recipes.calories')}</span>
                    <span class="recipe-time">⏱️ ${r.time}</span>
                </div>
            </div>
        </div>
    `).join('');
    container.querySelectorAll('.recipe-card').forEach(card => {
        card.addEventListener('click', () => openRecipeModal(parseInt(card.dataset.recipeId)));
    });
}

function openRecipeModal(id) {
    const lang = getLang();
    const r = recipes.find(rec => rec.id === id);
    if (!r) return;
    selectedRecipe = r;
    const modal = document.getElementById('recipe-modal');
    modal.innerHTML = `
        <div class="modal">
            <div class="modal-header">
                <img src="${r.image}" alt="${lang === 'tr' ? r.nametr : r.name}" class="modal-img">
                <button class="modal-close">✕</button>
            </div>
            <div class="modal-body">
                <h2 class="modal-title">${lang === 'tr' ? r.nametr : r.name}</h2>
                <div class="modal-meta">
                    <span>🔥 ${r.calories} ${t('recipes.calories')}</span>
                    <span>⏱️ ${r.time}</span>
                    <span>${t('recipes.' + r.category)}</span>
                </div>
                <p style="margin-top:1rem;color:var(--text-medium);">${lang === 'tr' ? r.descriptionTr : r.description}</p>
                <div class="modal-section">
                    <h3 class="modal-section-title">🥕 ${t('recipes.ingredients')}</h3>
                    <ul class="modal-list">${(lang === 'tr' ? r.ingredientsTr : r.ingredients).map(i => `<li>${i}</li>`).join('')}</ul>
                </div>
                <div class="modal-section">
                    <h3 class="modal-section-title">👨‍🍳 ${t('recipes.instructions')}</h3>
                    <ol class="modal-list">${(lang === 'tr' ? r.instructionsTr : r.instructions).map(i => `<li>${i}</li>`).join('')}</ol>
                </div>
                <div class="modal-section">
                    <h3 class="modal-section-title">📊 ${t('recipes.nutritionInfo')}</h3>
                    <div class="nutrition-grid">
                        <div class="nutrition-item"><div class="nutrition-value">${r.nutrition.protein}g</div><div class="nutrition-label">Protein</div></div>
                        <div class="nutrition-item"><div class="nutrition-value">${r.nutrition.carbs}g</div><div class="nutrition-label">Carbs</div></div>
                        <div class="nutrition-item"><div class="nutrition-value">${r.nutrition.fat}g</div><div class="nutrition-label">Fat</div></div>
                        <div class="nutrition-item"><div class="nutrition-value">${r.calories}</div><div class="nutrition-label">Calories</div></div>
                    </div>
                </div>
            </div>
        </div>
    `;
    modal.classList.remove('hidden');
    modal.querySelector('.modal-close')?.addEventListener('click', closeModal);
}

function closeModal() {
    document.getElementById('recipe-modal')?.classList.add('hidden');
    selectedRecipe = null;
}
