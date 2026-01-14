/**
 * SmartFit v4 - Fitness Page
 * Exercise categories, daily workouts, YouTube links
 */
import { requireAuth, getLang } from '../auth.js';
import { t } from '../i18n.js';
import { exercises, exerciseCategories, getExercisesByCategory, getTodayWorkout, getRandomMotivation, getExerciseById } from '../fitness_data.js';
import { renderNavbar, initNavbar } from '../components/navbar.js';
import { renderSidebar, initSidebar } from '../components/sidebar.js';

let currentCategory = 'all';

export function renderFitnessPage() {
    if (!requireAuth()) return '';
    const lang = getLang();
    const todayWorkout = getTodayWorkout(lang);
    const motivation = getRandomMotivation(lang);

    return `
        <div class="app-layout">
            ${renderSidebar('fitness')}
            <div class="main-content">
                ${renderNavbar('fitness')}
                <main class="fitness-page">
            <header class="fitness-header">
                <h1 class="fitness-title">🏋️ ${t('fitness.title')}</h1>
                <p class="fitness-subtitle">${t('fitness.subtitle')}</p>
            </header>
            
            <!-- Motivation -->
            <div class="motivation-card" style="margin-bottom:1.5rem;">
                <p class="motivation-text">${motivation}</p>
            </div>
            
            <!-- Today's Workout -->
            <div class="card" style="margin-bottom:1.5rem;background:linear-gradient(135deg,var(--primary),var(--secondary));">
                <div class="card-header" style="border:none;">
                    <h2 class="card-title" style="color:white;">📅 ${t('fitness.todayWorkout')}</h2>
                    <span style="color:white;font-weight:600;">${todayWorkout.duration}</span>
                </div>
                <div class="card-body">
                    <h3 style="color:white;font-size:1.5rem;margin-bottom:1rem;">${todayWorkout.name}</h3>
                    <div class="today-workout-exercises">
                        ${todayWorkout.exercises.map(id => {
        const ex = getExerciseById(id);
        return `<span class="workout-exercise-tag">${ex ? (lang === 'tr' ? ex.nameTr : ex.nameEn) : ''}</span>`;
    }).join('')}
                    </div>
                </div>
            </div>
            
            <!-- Category Filter -->
            <div class="fitness-categories">
                <button class="category-btn active" data-category="all">${t('fitness.all')}</button>
                ${Object.entries(exerciseCategories).map(([key, cat]) =>
        `<button class="category-btn" data-category="${key}">${cat.icon} ${lang === 'tr' ? cat.nameTr : cat.nameEn}</button>`
    ).join('')}
            </div>
            
            <!-- Exercise Grid -->
            <div id="exercises-grid" class="exercises-grid"></div>
            
            <div id="exercise-modal" class="modal-overlay hidden"></div>
                </main>
            </div>
        </div>
    `;
}

export function initFitnessPage() {
    initNavbar();
    initSidebar();

    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentCategory = btn.dataset.category;
            renderExercises();
        });
    });

    renderExercises();

    document.getElementById('exercise-modal')?.addEventListener('click', e => {
        if (e.target.id === 'exercise-modal' || e.target.classList.contains('modal-close')) {
            closeModal();
        }
    });
}

function renderExercises() {
    const lang = getLang();
    const filtered = getExercisesByCategory(currentCategory);
    const container = document.getElementById('exercises-grid');
    if (!container) return;

    container.innerHTML = filtered.map(ex => `
        <div class="exercise-card" data-exercise-id="${ex.id}">
            <div class="exercise-icon">${exerciseCategories[ex.category]?.icon || '🏋️'}</div>
            <div class="exercise-content">
                <div class="exercise-category">${lang === 'tr' ? exerciseCategories[ex.category]?.nameTr : exerciseCategories[ex.category]?.nameEn}</div>
                <div class="exercise-name">${lang === 'tr' ? ex.nameTr : ex.nameEn}</div>
                <div class="exercise-muscle">${lang === 'tr' ? ex.muscleTr : ex.muscleEn}</div>
                ${ex.homeOk ? `<span class="home-badge">🏠 ${t('fitness.homeOk')}</span>` : ''}
            </div>
        </div>
    `).join('');

    container.querySelectorAll('.exercise-card').forEach(card => {
        card.addEventListener('click', () => openExerciseModal(parseInt(card.dataset.exerciseId)));
    });
}

function openExerciseModal(id) {
    const lang = getLang();
    const ex = getExerciseById(id);
    if (!ex) return;

    // Extract video ID from various YouTube URL formats
    const extractVideoId = (url) => {
        if (!url) return null;
        // Handle youtube.com/watch?v=ID
        let match = url.match(/[?&]v=([a-zA-Z0-9_-]{11})/);
        if (match) return match[1];
        // Handle youtu.be/ID
        match = url.match(/youtu\.be\/([a-zA-Z0-9_-]{11})/);
        if (match) return match[1];
        // Handle youtube.com/embed/ID
        match = url.match(/embed\/([a-zA-Z0-9_-]{11})/);
        if (match) return match[1];
        return null;
    };

    const videoId = extractVideoId(ex.youtube);
    const hasValidVideo = videoId && videoId.length === 11;

    // Show video if available, otherwise show exercise illustration placeholder
    const exerciseSection = hasValidVideo ? `
        <div class="exercise-video" style="position:relative;padding-bottom:56.25%;height:0;overflow:hidden;border-radius:12px;background:#000;">
            <iframe 
                src="https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1" 
                style="position:absolute;top:0;left:0;width:100%;height:100%;border:none;"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                allowfullscreen
                loading="lazy"
            ></iframe>
        </div>
    ` : `
        <div class="exercise-illustration" style="background:linear-gradient(135deg,var(--primary),var(--secondary));padding:2rem;text-align:center;border-radius:12px;color:white;">
            <div style="font-size:4rem;margin-bottom:0.5rem;">${exerciseCategories[ex.category]?.icon || '🏋️'}</div>
            <h3 style="margin:0;font-size:1.5rem;">${lang === 'tr' ? ex.nameTr : ex.nameEn}</h3>
        </div>
    `;

    const modal = document.getElementById('exercise-modal');
    modal.innerHTML = `
        <div class="modal" style="max-width:700px;">
            <div class="modal-header" style="padding:1rem;background:var(--primary);">
                <h2 style="color:white;margin:0;">${lang === 'tr' ? ex.nameTr : ex.nameEn}</h2>
                <button class="modal-close" style="color:white;">✕</button>
            </div>
            <div class="modal-body">
                <!-- Exercise Illustration -->
                ${exerciseSection}
                
                <!-- Details -->
                <div class="exercise-details" style="margin-top:1.5rem;">
                    <div class="detail-row">
                        <span class="detail-label">💪 ${t('fitness.targetMuscle')}:</span>
                        <span class="detail-value">${lang === 'tr' ? ex.muscleTr : ex.muscleEn}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">📂 ${t('fitness.category')}:</span>
                        <span class="detail-value">${lang === 'tr' ? exerciseCategories[ex.category]?.nameTr : exerciseCategories[ex.category]?.nameEn}</span>
                    </div>
                    <div class="detail-row">
                        <span class="detail-label">🏠 ${t('fitness.homeOk')}:</span>
                        <span class="detail-value">${ex.homeOk ? '✅' : '❌'}</span>
                    </div>
                </div>
                
                <div style="margin-top:1.5rem;padding:1rem;background:var(--bg-soft);border-radius:8px;">
                    <h4 style="margin:0 0 0.5rem 0;color:var(--primary);">📝 ${lang === 'tr' ? 'Nasıl Yapılır' : 'How to Do It'}</h4>
                    <p style="margin:0;color:var(--text-medium);line-height:1.6;">
                        ${lang === 'tr' ? ex.descTr : ex.descEn}
                    </p>
                </div>
            </div>
        </div>
    `;
    modal.classList.remove('hidden');
    modal.querySelector('.modal-close')?.addEventListener('click', closeModal);
}

function closeModal() {
    const modal = document.getElementById('exercise-modal');
    // Stop video by removing iframe src
    const iframe = modal.querySelector('iframe');
    if (iframe) iframe.src = '';
    modal.classList.add('hidden');
}
