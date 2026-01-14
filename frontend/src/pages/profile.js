/**
 * SmartFit v4 - Dedicated User Profile Page
 * Complete profile management with BMI, BMR, and diet recommendations
 */
import { requireAuth, getUserId, getLang } from '../auth.js';
import { t } from '../i18n.js';
import { showToast } from '../main.js';
import { renderNavbar, initNavbar } from '../components/navbar.js';
import { renderSidebar, initSidebar } from '../components/sidebar.js';

const API_BASE = '/api';

export function renderProfilePage() {
    if (!requireAuth()) return '';
    const lang = getLang();

    return `
        <div class="app-layout">
            ${renderSidebar('profile')}
            <div class="main-content">
                ${renderNavbar('profile')}
                <main class="profile-page">
            <header class="profile-header">
                <h1 class="profile-title">👤 ${lang === 'tr' ? 'Kullanıcı Profili' : 'User Profile'}</h1>
                <p class="profile-subtitle">${lang === 'tr' ? 'Kişiselleştirilmiş öneriler için profilinizi tamamlayın' : 'Complete your profile for personalized recommendations'}</p>
            </header>
            
            <div class="profile-container">
                <!-- Health Stats Cards -->
                <div class="health-stats-grid" id="health-stats">
                    <div class="health-stat-card bmi">
                        <div class="health-stat-icon">📊</div>
                        <div class="health-stat-value" id="bmi-value">--</div>
                        <div class="health-stat-label">${lang === 'tr' ? 'VKİ' : 'BMI'}</div>
                        <div class="health-stat-category" id="bmi-category"></div>
                    </div>
                    <div class="health-stat-card bmr">
                        <div class="health-stat-icon">🔥</div>
                        <div class="health-stat-value" id="bmr-value">--</div>
                        <div class="health-stat-label">${lang === 'tr' ? 'BMR (Bazal Metabolizma)' : 'BMR (Basal Metabolic Rate)'}</div>
                    </div>
                    <div class="health-stat-card calories">
                        <div class="health-stat-icon">⚡</div>
                        <div class="health-stat-value" id="daily-calories">--</div>
                        <div class="health-stat-label">${lang === 'tr' ? 'Günlük Kalori İhtiyacı' : 'Daily Calorie Need'}</div>
                    </div>
                </div>
                
                <!-- BMI Health Analysis Card -->
                <div class="card bmi-analysis-card" id="bmi-analysis-card" style="margin-bottom:1.5rem;display:none;">
                    <div class="card-header" style="background:linear-gradient(135deg,var(--primary),var(--secondary));">
                        <h2 class="card-title" style="color:white;">📊 ${t('bmi.title')}</h2>
                    </div>
                    <div class="card-body">
                        <div class="bmi-details">
                            <div class="bmi-category-display" id="bmi-category-display">
                                <span class="bmi-label">${t('bmi.category')}:</span>
                                <span class="bmi-value-text" id="bmi-category-text">--</span>
                            </div>
                            <div class="bmi-description" id="bmi-description" style="margin-top:1rem;padding:1rem;background:#f8f9fa;border-radius:8px;border-left:4px solid var(--primary);">
                                <p style="margin:0;color:var(--text-medium);line-height:1.6;"></p>
                            </div>
                            <div class="bmi-risks" id="bmi-risks" style="margin-top:1rem;">
                                <h4 style="margin:0 0 0.5rem 0;color:var(--text-dark);">⚠️ ${lang === 'tr' ? 'Sağlık Riskleri' : 'Health Risks'}:</h4>
                                <p id="bmi-risks-text" style="margin:0;color:var(--text-medium);line-height:1.6;"></p>
                            </div>
                            <div class="bmi-influence" id="bmi-influence" style="margin-top:1.5rem;padding:1rem;background:linear-gradient(135deg,#e8f5e9,#f1f8e9);border-radius:8px;">
                                <h4 style="margin:0 0 0.5rem 0;color:#2e7d32;">🎯 ${t('bmi.influence')}</h4>
                                <p id="bmi-influence-text" style="margin:0;color:#33691e;line-height:1.6;"></p>
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- Diet Recommendation -->
                <div class="card diet-recommendation-card" id="diet-card" style="margin-bottom:1.5rem;">
                    <div class="card-header">
                        <h2 class="card-title">🥗 ${lang === 'tr' ? 'Önerilen Diyet Programı' : 'Recommended Diet Program'}</h2>
                    </div>
                    <div class="card-body" id="diet-content">
                        <div class="empty-state">
                            <div class="empty-state-icon">📋</div>
                            <p>${lang === 'tr' ? 'Diyet önerisi almak için profilinizi tamamlayın' : 'Complete your profile to get diet recommendations'}</p>
                        </div>
                    </div>
                </div>
                
                <!-- Profile Form -->
                <div class="card">
                    <div class="card-header">
                        <h2 class="card-title">📝 ${lang === 'tr' ? 'Profil Bilgileri' : 'Profile Information'}</h2>
                    </div>
                    <div class="card-body">
                        <form id="profile-form">
                            <div class="form-grid">
                                <div class="form-group">
                                    <label class="form-label">${t('profile.height')} (cm) *</label>
                                    <input type="number" id="height" class="form-input" placeholder="170" min="100" max="250" required>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">${t('profile.weight')} (kg) *</label>
                                    <input type="number" id="weight" class="form-input" placeholder="70" min="30" max="300" required>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">${t('profile.age')} *</label>
                                    <input type="number" id="age" class="form-input" placeholder="25" min="10" max="120" required>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">${t('profile.gender')}</label>
                                    <select id="gender" class="form-input">
                                        <option value="male">${lang === 'tr' ? 'Erkek' : 'Male'}</option>
                                        <option value="female">${lang === 'tr' ? 'Kadın' : 'Female'}</option>
                                        <option value="other">${lang === 'tr' ? 'Diğer' : 'Other'}</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">${t('profile.activity')}</label>
                                    <select id="activity" class="form-input">
                                        <option value="sedentary">${lang === 'tr' ? 'Hareketsiz (masa başı)' : 'Sedentary (desk job)'}</option>
                                        <option value="light">${lang === 'tr' ? 'Hafif (haftada 1-2 egzersiz)' : 'Light (1-2 workouts/week)'}</option>
                                        <option value="moderate">${lang === 'tr' ? 'Orta (haftada 3-5 egzersiz)' : 'Moderate (3-5 workouts/week)'}</option>
                                        <option value="active">${lang === 'tr' ? 'Aktif (haftada 6-7 egzersiz)' : 'Active (6-7 workouts/week)'}</option>
                                        <option value="very_active">${lang === 'tr' ? 'Çok Aktif (günde 2 egzersiz)' : 'Very Active (2x daily)'}</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label class="form-label">${t('profile.goal')}</label>
                                    <select id="goal" class="form-input">
                                        <option value="lose_weight">${lang === 'tr' ? 'Kilo Vermek' : 'Lose Weight'}</option>
                                        <option value="maintain">${lang === 'tr' ? 'Kiloyu Korumak' : 'Maintain Weight'}</option>
                                        <option value="gain_muscle">${lang === 'tr' ? 'Kas Kazanmak' : 'Gain Muscle'}</option>
                                    </select>
                                </div>
                            </div>
                            
                            <div class="form-group" style="margin-top:1rem;">
                                <label class="checkbox-label">
                                    <input type="checkbox" id="smoking">
                                    <span>🚬 ${t('profile.smoking')}</span>
                                </label>
                            </div>
                            
                            <button type="submit" class="btn btn-primary btn-block btn-lg" style="margin-top:1.5rem;">
                                💾 ${lang === 'tr' ? 'Profili Kaydet' : 'Save Profile'}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
                </main>
            </div>
        </div>
    `;
}

export function initProfilePage() {
    const userId = getUserId();
    if (!userId) return;
    const lang = getLang();

    initNavbar();
    initSidebar();

    // Load existing profile
    loadProfile(userId);

    // Form submission
    document.getElementById('profile-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        await saveProfile(userId);
    });
}

async function loadProfile(userId) {
    const lang = getLang();

    try {
        const response = await fetch(`${API_BASE}/profile/${userId}`);

        if (response.status === 404) {
            // No profile yet
            return;
        }

        if (!response.ok) throw new Error('Failed to load profile');

        const profile = await response.json();

        // Fill form
        if (profile.height) document.getElementById('height').value = profile.height;
        if (profile.weight) document.getElementById('weight').value = profile.weight;
        if (profile.age) document.getElementById('age').value = profile.age;
        if (profile.gender) document.getElementById('gender').value = profile.gender;
        if (profile.activity_level) document.getElementById('activity').value = profile.activity_level;
        if (profile.goal) document.getElementById('goal').value = profile.goal;
        if (profile.smoking) document.getElementById('smoking').checked = profile.smoking;

        // Update health stats
        document.getElementById('bmi-value').textContent = profile.bmi || '--';
        document.getElementById('bmr-value').textContent = profile.bmr ? `${profile.bmr} cal` : '--';
        document.getElementById('daily-calories').textContent = profile.recommended_calories ? `${profile.recommended_calories} cal` : '--';

        const bmiCategory = document.getElementById('bmi-category');
        if (profile.bmi_category) {
            const categoryMap = {
                underweight: { en: 'Underweight', tr: 'Zayıf', color: '#3b82f6' },
                normal: { en: 'Normal', tr: 'Normal', color: '#10b981' },
                overweight: { en: 'Overweight', tr: 'Fazla Kilolu', color: '#f59e0b' },
                obese: { en: 'Obese', tr: 'Obez', color: '#ef4444' }
            };
            const cat = categoryMap[profile.bmi_category] || { en: profile.bmi_category, tr: profile.bmi_category, color: '#6b7280' };
            bmiCategory.textContent = lang === 'tr' ? cat.tr : cat.en;
            bmiCategory.style.color = cat.color;

            // Populate BMI Health Analysis Card
            const bmiAnalysisCard = document.getElementById('bmi-analysis-card');
            const bmiCategoryText = document.getElementById('bmi-category-text');
            const bmiDescription = document.getElementById('bmi-description');
            const bmiRisksText = document.getElementById('bmi-risks-text');
            const bmiInfluenceText = document.getElementById('bmi-influence-text');

            if (bmiAnalysisCard && profile.bmi) {
                bmiAnalysisCard.style.display = 'block';

                // Set category text with color
                bmiCategoryText.textContent = lang === 'tr' ? cat.tr : cat.en;
                bmiCategoryText.style.color = cat.color;
                bmiCategoryText.style.fontWeight = 'bold';
                bmiCategoryText.style.fontSize = '1.2rem';

                // Set description based on category
                const descriptions = {
                    underweight: {
                        en: 'Your BMI indicates you are underweight. Consider consulting a nutritionist for a balanced weight gain plan.',
                        tr: 'VKİ değeriniz düşük kilo göstermektedir. Dengeli kilo alımı için bir beslenme uzmanına danışmanız önerilir.'
                    },
                    normal: {
                        en: 'Your BMI is in a healthy range. Maintain your current lifestyle with balanced nutrition and regular exercise.',
                        tr: 'VKİ değeriniz sağlıklı aralıkta. Dengeli beslenme ve düzenli egzersizle mevcut yaşam tarzınızı sürdürün.'
                    },
                    overweight: {
                        en: 'Your BMI indicates overweight. A moderate calorie deficit with increased physical activity is recommended.',
                        tr: 'VKİ değeriniz fazla kilo göstermektedir. Artan fiziksel aktivite ile birlikte ılımlı bir kalori açığı önerilir.'
                    },
                    obese: {
                        en: 'Your BMI indicates obesity which may increase health risks. Consider consulting a healthcare professional.',
                        tr: 'VKİ değeriniz obezite göstermektedir, bu durum sağlık risklerini artırabilir. Bir sağlık uzmanına danışmanız önerilir.'
                    }
                };
                const descObj = descriptions[profile.bmi_category] || descriptions.normal;
                bmiDescription.querySelector('p').textContent = lang === 'tr' ? descObj.tr : descObj.en;
                bmiDescription.style.borderLeftColor = cat.color;

                // Set health risks
                const risks = {
                    underweight: {
                        en: 'Low weight may cause weakness, nutritional deficiencies, and immune system issues.',
                        tr: 'Düşük kilo; halsizlik, besin eksiklikleri ve bağışıklık sistemi sorunlarına neden olabilir.'
                    },
                    normal: {
                        en: 'Healthy weight range. Continue maintaining a balanced lifestyle.',
                        tr: 'Sağlıklı kilo aralığı. Dengeli yaşam tarzını sürdürmeye devam edin.'
                    },
                    overweight: {
                        en: 'Excess weight may increase risk of type 2 diabetes, heart disease, and joint problems.',
                        tr: 'Fazla kilo; tip 2 diyabet, kalp hastalığı ve eklem sorunları riskini artırabilir.'
                    },
                    obese: {
                        en: 'Obesity significantly increases risk of heart disease, diabetes, sleep apnea, and other conditions.',
                        tr: 'Obezite; kalp hastalığı, diyabet, uyku apnesi ve diğer durumların riskini önemli ölçüde artırır.'
                    }
                };
                const riskObj = risks[profile.bmi_category] || risks.normal;
                bmiRisksText.textContent = lang === 'tr' ? riskObj.tr : riskObj.en;

                // Set diet influence based on goal and BMI
                let influenceText = '';
                const goal = profile.goal || 'maintain';
                if (goal === 'lose_weight') {
                    influenceText = lang === 'tr'
                        ? `VKİ değeriniz (${profile.bmi}) göz önünde bulundurularak, günlük ${profile.recommended_calories || '--'} kalori hedefi belirlendi. Kilo verme hedefi için 300-500 kalori açığı uygulanmaktadır.`
                        : `Based on your BMI (${profile.bmi}), a daily target of ${profile.recommended_calories || '--'} calories is set. A 300-500 calorie deficit is applied for weight loss.`;
                } else if (goal === 'gain_muscle') {
                    influenceText = lang === 'tr'
                        ? `VKİ değeriniz (${profile.bmi}) ile birlikte, kas gelişimi için günlük ${profile.recommended_calories || '--'} kalori hedefi belirlendi. Kalori fazlası uygulanmaktadır.`
                        : `Combined with your BMI (${profile.bmi}), a daily target of ${profile.recommended_calories || '--'} calories is set for muscle gain. A calorie surplus is applied.`;
                } else {
                    influenceText = lang === 'tr'
                        ? `VKİ değeriniz (${profile.bmi}) ile mevcut kilonuzu korumak için günlük ${profile.recommended_calories || '--'} kalori hedefi belirlendi.`
                        : `Based on your BMI (${profile.bmi}), a daily target of ${profile.recommended_calories || '--'} calories is set to maintain your current weight.`;
                }
                bmiInfluenceText.textContent = influenceText;
            }
        }

        // Update diet recommendation
        const dietContent = document.getElementById('diet-content');
        if (profile.diet_recommendation) {
            let html = profile.diet_recommendation
                .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

            dietContent.innerHTML = `
                <div class="diet-method-badge">${profile.diet_method || (lang === 'tr' ? 'Dengeli Beslenme' : 'Balanced Diet')}</div>
                <p class="diet-text">${html}</p>
            `;
        }

    } catch (err) {
        console.error('Error loading profile:', err);
    }
}

async function saveProfile(userId) {
    const lang = getLang();
    const btn = document.querySelector('#profile-form button[type="submit"]');
    btn.disabled = true;
    btn.innerHTML = '⏳ ...';

    const data = {
        height: parseFloat(document.getElementById('height').value) || null,
        weight: parseFloat(document.getElementById('weight').value) || null,
        age: parseInt(document.getElementById('age').value) || null,
        gender: document.getElementById('gender').value,
        activity_level: document.getElementById('activity').value,
        goal: document.getElementById('goal').value,
        smoking: document.getElementById('smoking').checked
    };

    try {
        const response = await fetch(`${API_BASE}/profile/${userId}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });

        if (!response.ok) throw new Error('Failed to save');

        showToast(lang === 'tr' ? 'Profil kaydedildi!' : 'Profile saved!', 'success');
        await loadProfile(userId);
    } catch (err) {
        showToast(lang === 'tr' ? 'Hata oluştu' : 'Error saving profile', 'error');
    }

    btn.disabled = false;
    btn.innerHTML = `💾 ${lang === 'tr' ? 'Profili Kaydet' : 'Save Profile'}`;
}
