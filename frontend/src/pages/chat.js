/**
 * SmartFit v4 - Chat Page with Enhanced NLP & i18n
 */
import { chatAPI, visionAPI } from '../api.js';
import { requireAuth, getUserId, getLang } from '../auth.js';
import { t } from '../i18n.js';
import { showToast } from '../main.js';
import { renderNavbar, initNavbar } from '../components/navbar.js';
import { renderSidebar, initSidebar } from '../components/sidebar.js';

// Quick Food Input Button Configuration
// Easy to extend - just add new entries
const QUICK_FOOD_BUTTONS = [
    {
        icon: '🍎',
        label: { en: 'Fruit', tr: 'Meyve' },
        text: { en: 'I ate an apple', tr: 'Elma yedim' }
    },
    {
        icon: '🍌',
        label: { en: 'Banana', tr: 'Muz' },
        text: { en: 'I ate a banana', tr: 'Muz yedim' }
    },
    {
        icon: '☕',
        label: { en: 'Coffee', tr: 'Kahve' },
        text: { en: 'I drank coffee', tr: 'Kahve içtim' }
    },
    {
        icon: '🥗',
        label: { en: 'Salad', tr: 'Salata' },
        text: { en: 'I ate a salad', tr: 'Salata yedim' }
    },
    {
        icon: '🍗',
        label: { en: 'Chicken', tr: 'Tavuk' },
        text: { en: 'I ate grilled chicken', tr: 'Izgara tavuk yedim' }
    },
    {
        icon: '🍕',
        label: { en: 'Pizza', tr: 'Pizza' },
        text: { en: 'I ate pizza', tr: 'Pizza yedim' }
    },
    {
        icon: '🥪',
        label: { en: 'Sandwich', tr: 'Sandviç' },
        text: { en: 'I ate a sandwich', tr: 'Sandviç yedim' }
    },
    {
        icon: '🥚',
        label: { en: 'Egg', tr: 'Yumurta' },
        text: { en: 'I ate eggs', tr: 'Yumurta yedim' }
    },
    {
        icon: '💧',
        label: { en: 'Water', tr: 'Su' },
        text: { en: 'I drank a glass of water', tr: '1 bardak su içtim' }
    },
    {
        icon: '🍚',
        label: { en: 'Rice', tr: 'Pilav' },
        text: { en: 'I ate rice', tr: 'Pilav yedim' }
    }
];

function renderQuickFoodButtons(lang) {
    return QUICK_FOOD_BUTTONS.map(btn =>
        `<button class="quick-food-btn" data-text="${btn.text[lang]}" title="${btn.label[lang]}">
            <span class="quick-food-icon">${btn.icon}</span>
        </button>`
    ).join('');
}

export function renderChatPage() {
    if (!requireAuth()) return '';
    const lang = getLang();
    return `
        <div class="app-layout">
            ${renderSidebar('chat')}
            <div class="main-content">
                <div class="chat-page">
                    ${renderNavbar('chat')}
                    <div class="chat-container">
                <div class="chat-header">
                    <h1 class="chat-title"><span class="chat-status"></span>${t('chat.title')}</h1>
                    <p class="chat-subtitle">${t('chat.subtitle')}</p>
                </div>
                <div class="chat-messages" id="chat-messages">
                    <div class="message assistant">
                        <div class="message-bubble">
                            <p>${t('chat.welcome')}</p>
                            <p style="margin-top:0.5rem">${t('chat.welcomeDesc')}</p>
                            <p style="margin-top:0.5rem"><strong>${t('chat.tryExamples')}</strong></p>
                            <ul style="margin-top:0.5rem;padding-left:1rem;"><li>${t('chat.example1')}</li><li>${t('chat.example2')}</li><li>${t('chat.example3')}</li></ul>
                        </div>
                    </div>
                </div>
                <div class="chat-input-container">
                    <div class="chat-input-wrapper">
                        <textarea id="chat-input" class="chat-input" placeholder="${t('chat.placeholder')}" rows="1"></textarea>
                        <label for="image-upload" class="chat-send-btn" style="background:var(--secondary);" title="${t('chat.uploadImage')}">📷<input type="file" id="image-upload" accept="image/*" style="display:none"></label>
                        <button id="chat-send-btn" class="chat-send-btn" title="Send">➤</button>
                    </div>
                    <div class="quick-food-buttons" id="quick-food-buttons">
                        ${renderQuickFoodButtons(lang)}
                    </div>
                </div>
            </div>
        </div>
        </div>
        </div>
    `;
}

export function initChatPage() {
    const userId = getUserId();
    if (!userId) return;
    initNavbar();
    initSidebar();
    const chatInput = document.getElementById('chat-input');
    const sendBtn = document.getElementById('chat-send-btn');
    const imageUpload = document.getElementById('image-upload');
    chatInput?.addEventListener('input', () => { chatInput.style.height = 'auto'; chatInput.style.height = Math.min(chatInput.scrollHeight, 120) + 'px'; });
    chatInput?.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } });
    sendBtn?.addEventListener('click', sendMessage);
    imageUpload?.addEventListener('change', handleImageUpload);

    // Quick food button handlers - pre-fill input, don't auto-send
    document.querySelectorAll('.quick-food-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            chatInput.value = btn.dataset.text;
            chatInput.focus();
            // Trigger input event to resize textarea if needed
            chatInput.dispatchEvent(new Event('input'));
        });
    });
}

async function sendMessage() {
    const userId = getUserId();
    const chatInput = document.getElementById('chat-input');
    const sendBtn = document.getElementById('chat-send-btn');
    const message = chatInput.value.trim();
    if (!message) return;
    chatInput.value = ''; chatInput.style.height = 'auto';
    addMessage('user', message);
    sendBtn.disabled = true;
    const typingId = addTypingIndicator();
    try {
        const response = await chatAPI.sendMessage(userId, message);
        removeTypingIndicator(typingId);
        let html = `<p>${response.response}</p>`;
        if (response.detected_foods?.length > 0) {
            html += `<div class="detected-foods"><div class="detected-foods-title">📝 ${t('chat.logged')}</div>`;
            response.detected_foods.forEach(f => { html += `<div class="detected-food-item"><span class="detected-food-name">${f.quantity > 1 ? f.quantity + 'x ' : ''}${f.name}</span><span class="detected-food-cal">${Math.round(f.total_calories)} cal</span></div>`; });
            html += `<div class="detected-food-item" style="border-top:1px solid rgba(0,0,0,0.1);padding-top:0.5rem;margin-top:0.5rem;"><strong>${t('chat.total')}</strong><strong>${Math.round(response.total_calories)} cal</strong></div></div>`;
        }
        addMessage('assistant', html, true);
    } catch (err) {
        removeTypingIndicator(typingId);
        addMessage('assistant', t('chat.noFoodsDetected'));
    }
    sendBtn.disabled = false;
}

async function handleImageUpload(e) {
    const userId = getUserId();
    const file = e.target.files[0];
    if (!file) return;
    const lang = getLang();

    addMessage('user', `📷 ${file.name}`);
    const typingId = addTypingIndicator();

    try {
        const response = await visionAPI.analyzeAndLog(userId, file);
        removeTypingIndicator(typingId);

        // Build response message with category info
        let html = `<p>${response.message}</p>`;

        // Show detected category with confidence if available
        if (response.detected_category && response.detected_category !== 'unknown') {
            const confidencePercent = Math.round((response.confidence || 0) * 100);
            html += `<div class="detected-foods" style="margin-top:0.5rem;">`;
            html += `<div class="detected-foods-title">📷 ${lang === 'tr' ? 'Algılanan Kategori' : 'Detected Category'}</div>`;
            html += `<div class="detected-food-item">`;
            html += `<span class="detected-food-name">${response.detected_category.replace('_', ' ')}</span>`;
            html += `<span class="detected-food-cal">${confidencePercent}% ${lang === 'tr' ? 'güven' : 'confidence'}</span>`;
            html += `</div></div>`;

            // Pre-fill chat input with category hint
            const chatInput = document.getElementById('chat-input');
            if (chatInput) {
                const categoryHints = {
                    'beverage': lang === 'tr' ? 'Bir fincan kahve içtim' : 'I drank a cup of coffee',
                    'pasta': lang === 'tr' ? 'Bir porsiyon makarna yedim' : 'I ate a portion of pasta',
                    'protein_meal': lang === 'tr' ? 'Tavuk veya et yedim' : 'I ate chicken or meat',
                    'egg_based_food': lang === 'tr' ? 'Yumurta yedim' : 'I ate eggs',
                    'mixed_food': lang === 'tr' ? 'Karışık yemek yedim' : 'I ate a mixed meal'
                };
                chatInput.value = categoryHints[response.detected_category] || '';
                chatInput.focus();
            }
        }

        addMessage('assistant', html, true);
        showToast(t('chat.imageUploaded'), 'success');

    } catch (err) {
        removeTypingIndicator(typingId);
        addMessage('assistant', lang === 'tr'
            ? '❌ Görüntü analizi başarısız oldu. Lütfen yemeğinizi yazarak açıklayın.'
            : '❌ Image analysis failed. Please describe your meal by typing.');
    }
    e.target.value = '';
}


function addMessage(type, content, isHtml = false) {
    const container = document.getElementById('chat-messages');
    if (!container) return;
    const time = new Date().toLocaleTimeString(getLang() === 'tr' ? 'tr-TR' : 'en-US', { hour: '2-digit', minute: '2-digit' });
    const div = document.createElement('div');
    div.className = `message ${type}`;
    div.innerHTML = `<div class="message-bubble">${isHtml ? content : `<p>${content}</p>`}</div><div class="message-time">${time}</div>`;
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
}

function addTypingIndicator() {
    const container = document.getElementById('chat-messages');
    const id = 'typing-' + Date.now();
    const div = document.createElement('div');
    div.id = id; div.className = 'message assistant';
    div.innerHTML = '<div class="message-bubble"><p>●●●</p></div>';
    container.appendChild(div);
    container.scrollTop = container.scrollHeight;
    return id;
}

function removeTypingIndicator(id) {
    document.getElementById(id)?.remove();
}
