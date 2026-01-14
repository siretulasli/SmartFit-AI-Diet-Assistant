/**
 * SmartFit v3 - Progress Tracking Page
 * İlerleme Takip Sayfası
 * 
 * Kullanıcının kilo, enerji ve diyet uyum verilerini takip eder.
 * Görsel grafikler ve haftalık ilerleme formu içerir.
 */

// ============================================================================
// MODÜL İMPORTLARI
// ============================================================================
import { getUserId, getLang } from '../auth.js';
import { t } from '../i18n.js';
import { showToast } from '../main.js';
import { renderNavbar, initNavbar } from '../components/navbar.js';
import { renderSidebar } from '../components/sidebar.js';

// ============================================================================
// API İSTEKLERİ
// ============================================================================
const API_BASE = 'http://localhost:8000/api';

/**
 * İlerleme geçmişini getir
 * Get progress history from API
 */
async function fetchProgressHistory(userId) {
    try {
        const response = await fetch(`${API_BASE}/progress/${userId}/history?limit=12`);
        if (!response.ok) return [];
        return await response.json();
    } catch (error) {
        console.error('Progress history error:', error);
        return [];
    }
}

/**
 * İlerleme özetini getir
 * Get progress summary from API
 */
async function fetchProgressSummary(userId, lang) {
    try {
        const response = await fetch(`${API_BASE}/progress/${userId}/summary?lang=${lang}`);
        if (!response.ok) return null;
        return await response.json();
    } catch (error) {
        console.error('Progress summary error:', error);
        return null;
    }
}

/**
 * Yeni ilerleme kaydı gönder
 * Submit new progress entry
 */
async function submitProgress(userId, data, lang) {
    try {
        const response = await fetch(`${API_BASE}/progress/${userId}?lang=${lang}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!response.ok) {
            const err = await response.json();
            throw new Error(err.detail || 'Failed to submit progress');
        }
        return await response.json();
    } catch (error) {
        throw error;
    }
}

// ============================================================================
// SAYFA RENDER FONKSİYONU
// ============================================================================
export function renderProgressPage() {
    const lang = getLang();

    // Çeviri metinleri
    const texts = {
        title: lang === 'tr' ? 'İlerleme Takibi' : 'Progress Tracking',
        subtitle: lang === 'tr' ? 'Haftalık ilerlemenizi kaydedin ve grafiklerle takip edin' : 'Record your weekly progress and track with charts',
        submitTitle: lang === 'tr' ? 'Haftalık Kayıt' : 'Weekly Entry',
        weight: lang === 'tr' ? 'Mevcut Kilo (kg)' : 'Current Weight (kg)',
        energy: lang === 'tr' ? 'Enerji Seviyesi' : 'Energy Level',
        energyLow: lang === 'tr' ? 'Düşük' : 'Low',
        energyNormal: lang === 'tr' ? 'Normal' : 'Normal',
        energyHigh: lang === 'tr' ? 'Yüksek' : 'High',
        adherence: lang === 'tr' ? 'Diyet Uyumu (%)' : 'Diet Adherence (%)',
        submit: lang === 'tr' ? 'Kaydet' : 'Submit',
        chartTitle: lang === 'tr' ? 'Kilo Değişimi' : 'Weight Change',
        summaryTitle: lang === 'tr' ? 'Özet' : 'Summary',
        historyTitle: lang === 'tr' ? 'Geçmiş Kayıtlar' : 'History',
        noData: lang === 'tr' ? 'Henüz veri yok' : 'No data yet',
        startWeight: lang === 'tr' ? 'Başlangıç' : 'Start',
        currentWeight: lang === 'tr' ? 'Şu An' : 'Current',
        totalChange: lang === 'tr' ? 'Toplam Değişim' : 'Total Change',
        weeks: lang === 'tr' ? 'Hafta' : 'Weeks',
        avgAdherence: lang === 'tr' ? 'Ort. Uyum' : 'Avg. Adherence'
    };

    return `
        ${renderNavbar('progress')}
        <div class="app-layout">
            ${renderSidebar('progress')}
            <main class="main-content">
                <div class="page-header">
                    <h1>📈 ${texts.title}</h1>
                    <p class="page-subtitle">${texts.subtitle}</p>
                </div>

                <div class="progress-grid">
                    <!-- Sol Kolon: Form ve Özet -->
                    <div class="progress-left">
                        <!-- Haftalık Kayıt Formu -->
                        <div class="card">
                            <div class="card-header">
                                <h3>📝 ${texts.submitTitle}</h3>
                            </div>
                            <div class="card-body">
                                <form id="progress-form">
                                    <div class="form-group">
                                        <label for="weight">${texts.weight}</label>
                                        <input type="number" id="weight" step="0.1" min="30" max="300" required class="form-input">
                                    </div>
                                    <div class="form-group">
                                        <label for="energy">${texts.energy}</label>
                                        <select id="energy" required class="form-input">
                                            <option value="low">${texts.energyLow}</option>
                                            <option value="normal" selected>${texts.energyNormal}</option>
                                            <option value="high">${texts.energyHigh}</option>
                                        </select>
                                    </div>
                                    <div class="form-group">
                                        <label for="adherence">${texts.adherence}</label>
                                        <input type="range" id="adherence" min="0" max="100" value="70" class="form-range">
                                        <span id="adherence-value" class="range-value">70%</span>
                                    </div>
                                    <button type="submit" class="btn btn-primary btn-block">
                                        ${texts.submit}
                                    </button>
                                </form>
                            </div>
                        </div>

                        <!-- Özet Kartları -->
                        <div class="card">
                            <div class="card-header">
                                <h3>📊 ${texts.summaryTitle}</h3>
                            </div>
                            <div class="card-body">
                                <div id="summary-container" class="summary-grid">
                                    <div class="summary-loading">${texts.noData}</div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Sağ Kolon: Grafik ve Geçmiş -->
                    <div class="progress-right">
                        <!-- Kilo Grafiği -->
                        <div class="card">
                            <div class="card-header">
                                <h3>📉 ${texts.chartTitle}</h3>
                            </div>
                            <div class="card-body">
                                <div id="weight-chart" class="weight-chart">
                                    <div class="chart-loading">${texts.noData}</div>
                                </div>
                            </div>
                        </div>

                        <!-- Geçmiş Tablosu -->
                        <div class="card">
                            <div class="card-header">
                                <h3>📋 ${texts.historyTitle}</h3>
                            </div>
                            <div class="card-body">
                                <div id="history-container" class="history-table">
                                    <div class="history-loading">${texts.noData}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </div>

        <style>
            /* Progress Page Specific Styles */
            .progress-grid {
                display: grid;
                grid-template-columns: 1fr 2fr;
                gap: 1.5rem;
            }
            
            @media (max-width: 1024px) {
                .progress-grid {
                    grid-template-columns: 1fr;
                }
            }
            
            .progress-left, .progress-right {
                display: flex;
                flex-direction: column;
                gap: 1.5rem;
            }
            
            .form-range {
                width: 100%;
                margin: 0.5rem 0;
            }
            
            .range-value {
                font-weight: bold;
                color: var(--primary);
            }
            
            .summary-grid {
                display: grid;
                grid-template-columns: repeat(2, 1fr);
                gap: 1rem;
            }
            
            .summary-item {
                text-align: center;
                padding: 1rem;
                background: var(--bg-soft);
                border-radius: var(--radius-sm);
            }
            
            .summary-value {
                font-size: 1.5rem;
                font-weight: bold;
                color: var(--primary);
            }
            
            .summary-label {
                font-size: 0.85rem;
                color: var(--text-medium);
            }
            
            .summary-positive { color: #10b981; }
            .summary-negative { color: #ef4444; }
            
            /* Weight Chart - CSS Bar Chart */
            .weight-chart {
                min-height: 200px;
                display: flex;
                align-items: flex-end;
                gap: 4px;
                padding: 1rem 0;
            }
            
            .chart-bar-container {
                flex: 1;
                display: flex;
                flex-direction: column;
                align-items: center;
            }
            
            .chart-bar {
                width: 100%;
                max-width: 40px;
                background: linear-gradient(180deg, var(--primary), var(--primary-dark));
                border-radius: 4px 4px 0 0;
                transition: height 0.3s ease;
                min-height: 5px;
            }
            
            .chart-label {
                font-size: 0.7rem;
                color: var(--text-light);
                margin-top: 4px;
                writing-mode: vertical-rl;
                text-orientation: mixed;
            }
            
            .chart-value {
                font-size: 0.75rem;
                font-weight: bold;
                margin-bottom: 4px;
            }
            
            /* History Table */
            .history-table table {
                width: 100%;
                border-collapse: collapse;
            }
            
            .history-table th, .history-table td {
                padding: 0.75rem;
                text-align: left;
                border-bottom: 1px solid var(--border);
            }
            
            .history-table th {
                background: var(--bg-soft);
                font-weight: 600;
            }
            
            .energy-badge {
                padding: 0.25rem 0.5rem;
                border-radius: 12px;
                font-size: 0.8rem;
            }
            
            .energy-low { background: #fee2e2; color: #dc2626; }
            .energy-normal { background: #fef3c7; color: #d97706; }
            .energy-high { background: #d1fae5; color: #059669; }
            
            .weight-change-positive { color: #ef4444; }
            .weight-change-negative { color: #10b981; }
        </style>
    `;
}

// ============================================================================
// SAYFA BAŞLATMA FONKSİYONU
// ============================================================================
export function initProgressPage() {
    initNavbar();

    const userId = getUserId();
    const lang = getLang();

    if (!userId) {
        window.location.hash = '#/login';
        return;
    }

    // Form event listener
    const form = document.getElementById('progress-form');
    const adherenceInput = document.getElementById('adherence');
    const adherenceValue = document.getElementById('adherence-value');

    // Adherence slider güncelleme
    if (adherenceInput && adherenceValue) {
        adherenceInput.addEventListener('input', () => {
            adherenceValue.textContent = `${adherenceInput.value}%`;
        });
    }

    // Form submit
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            const weight = parseFloat(document.getElementById('weight').value);
            const energy = document.getElementById('energy').value;
            const adherence = parseInt(document.getElementById('adherence').value);

            try {
                const result = await submitProgress(userId, {
                    weight,
                    energy_level: energy,
                    adherence
                }, lang);

                showToast(result.message, 'success');

                // Verileri yenile
                loadProgressData(userId, lang);

                // Formu temizle
                form.reset();
                adherenceValue.textContent = '70%';

            } catch (error) {
                showToast(error.message || 'Error submitting progress', 'error');
            }
        });
    }

    // İlk veri yüklemesi
    loadProgressData(userId, lang);
}

/**
 * İlerleme verilerini yükle ve göster
 * Load and display progress data
 */
async function loadProgressData(userId, lang) {
    // Özeti yükle
    const summary = await fetchProgressSummary(userId, lang);
    renderSummary(summary, lang);

    // Geçmişi yükle
    const history = await fetchProgressHistory(userId);
    renderWeightChart(history);
    renderHistoryTable(history, lang);
}

/**
 * Özet kartlarını render et
 * Render summary cards
 */
function renderSummary(summary, lang) {
    const container = document.getElementById('summary-container');
    if (!container) return;

    if (!summary || summary.total_weeks === 0) {
        container.innerHTML = `<div class="summary-item" style="grid-column: span 2;">
            <p>${lang === 'tr' ? 'Henüz ilerleme kaydı yok. İlk kaydınızı ekleyin!' : 'No progress yet. Add your first entry!'}</p>
        </div>`;
        return;
    }

    const changeClass = summary.total_change < 0 ? 'summary-negative' : summary.total_change > 0 ? 'summary-positive' : '';
    const changeSign = summary.total_change > 0 ? '+' : '';

    container.innerHTML = `
        <div class="summary-item">
            <div class="summary-value">${summary.starting_weight} kg</div>
            <div class="summary-label">${lang === 'tr' ? 'Başlangıç' : 'Start'}</div>
        </div>
        <div class="summary-item">
            <div class="summary-value">${summary.current_weight} kg</div>
            <div class="summary-label">${lang === 'tr' ? 'Şu An' : 'Current'}</div>
        </div>
        <div class="summary-item">
            <div class="summary-value ${changeClass}">${changeSign}${summary.total_change} kg</div>
            <div class="summary-label">${lang === 'tr' ? 'Toplam' : 'Total'}</div>
        </div>
        <div class="summary-item">
            <div class="summary-value">${summary.total_weeks}</div>
            <div class="summary-label">${lang === 'tr' ? 'Hafta' : 'Weeks'}</div>
        </div>
        <div class="summary-item" style="grid-column: span 2;">
            <div class="summary-value">${summary.average_adherence}%</div>
            <div class="summary-label">${lang === 'tr' ? 'Ortalama Uyum' : 'Avg. Adherence'}</div>
        </div>
        <div class="summary-item" style="grid-column: span 2; background: var(--primary); color: white; border-radius: var(--radius-sm);">
            <p style="margin: 0; font-size: 0.95rem;">${summary.insight}</p>
        </div>
    `;
}

/**
 * Kilo grafiğini render et (CSS bar chart)
 * Render weight chart
 */
function renderWeightChart(history) {
    const container = document.getElementById('weight-chart');
    if (!container) return;

    if (!history || history.length === 0) {
        container.innerHTML = '<div class="chart-loading">📊 Grafik için veri yok</div>';
        return;
    }

    // Son 12 kaydı tarihe göre sırala (eskiden yeniye)
    const data = [...history].reverse().slice(-12);

    // Min/max değerleri bul
    const weights = data.map(d => d.weight);
    const minWeight = Math.min(...weights) - 2;
    const maxWeight = Math.max(...weights) + 2;
    const range = maxWeight - minWeight || 1;

    // Bar'ları oluştur
    const bars = data.map((entry, index) => {
        const height = ((entry.weight - minWeight) / range) * 150 + 20; // 20-170px arası
        const date = new Date(entry.timestamp);
        const label = `W${entry.week_number || index + 1}`;

        return `
            <div class="chart-bar-container">
                <div class="chart-value">${entry.weight}</div>
                <div class="chart-bar" style="height: ${height}px;"></div>
                <div class="chart-label">${label}</div>
            </div>
        `;
    }).join('');

    container.innerHTML = bars;
}

/**
 * Geçmiş tablosunu render et
 * Render history table
 */
function renderHistoryTable(history, lang) {
    const container = document.getElementById('history-container');
    if (!container) return;

    if (!history || history.length === 0) {
        container.innerHTML = `<p>${lang === 'tr' ? 'Kayıt bulunamadı' : 'No records found'}</p>`;
        return;
    }

    const headers = lang === 'tr'
        ? ['Hafta', 'Kilo', 'Değişim', 'Enerji', 'Uyum']
        : ['Week', 'Weight', 'Change', 'Energy', 'Adh.'];

    const energyMap = {
        low: { tr: 'Düşük', en: 'Low' },
        normal: { tr: 'Normal', en: 'Normal' },
        high: { tr: 'Yüksek', en: 'High' }
    };

    const rows = history.map(entry => {
        const changeClass = entry.weight_change < 0 ? 'weight-change-negative' : entry.weight_change > 0 ? 'weight-change-positive' : '';
        const changeSign = entry.weight_change > 0 ? '+' : '';
        const changeText = entry.weight_change !== null ? `${changeSign}${entry.weight_change} kg` : '-';
        const energyText = energyMap[entry.energy_level]?.[lang] || entry.energy_level;

        return `
            <tr>
                <td>${entry.week_number || '-'}</td>
                <td><strong>${entry.weight} kg</strong></td>
                <td class="${changeClass}">${changeText}</td>
                <td><span class="energy-badge energy-${entry.energy_level}">${energyText}</span></td>
                <td>${entry.adherence}%</td>
            </tr>
        `;
    }).join('');

    container.innerHTML = `
        <table>
            <thead>
                <tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr>
            </thead>
            <tbody>${rows}</tbody>
        </table>
    `;
}
