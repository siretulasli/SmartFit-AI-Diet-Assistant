/**
 * SmartFit v2 - API Communication Layer
 */
const API_BASE = '/api';

async function request(url, options = {}) {
    try {
        const response = await fetch(url, { headers: { 'Content-Type': 'application/json', ...options.headers }, ...options });
        if (!response.ok) {
            const error = await response.json().catch(() => ({ detail: 'Request failed' }));
            throw new Error(error.detail || 'Request failed');
        }
        // Handle 204 No Content (e.g., DELETE responses)
        if (response.status === 204) {
            return null;
        }
        return response.json();
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

export const authAPI = {
    register: (fullName, email, password) => request(`${API_BASE}/auth/register`, { method: 'POST', body: JSON.stringify({ full_name: fullName, email, password }) }),
    login: (email, password) => request(`${API_BASE}/auth/login`, { method: 'POST', body: JSON.stringify({ email, password }) }),
    getUser: (userId) => request(`${API_BASE}/auth/user/${userId}`),
    changePassword: (userId, currentPassword, newPassword) => request(`${API_BASE}/auth/change-password/${userId}`, { method: 'POST', body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }) })
};

export const dashboardAPI = {
    getStats: (userId) => request(`${API_BASE}/dashboard/${userId}`)
};

export const mealsAPI = {
    getToday: (userId) => request(`${API_BASE}/meals/${userId}/today`),
    getAll: (userId) => request(`${API_BASE}/meals/${userId}`),
    create: (userId, foodName, calories) => request(`${API_BASE}/meals/${userId}`, { method: 'POST', body: JSON.stringify({ food_name: foodName, calories }) }),
    delete: (mealId) => request(`${API_BASE}/meals/${mealId}`, { method: 'DELETE' })
};

export const waterAPI = {
    getToday: (userId) => request(`${API_BASE}/water/${userId}/today`),
    getTodayTotal: (userId) => request(`${API_BASE}/water/${userId}/today/total`),
    add: (userId, ml) => request(`${API_BASE}/water/${userId}`, { method: 'POST', body: JSON.stringify({ ml }) }),
    delete: (waterId) => request(`${API_BASE}/water/${waterId}`, { method: 'DELETE' })
};

export const chatAPI = {
    sendMessage: (userId, message) => request(`${API_BASE}/chat/${userId}`, { method: 'POST', body: JSON.stringify({ message }) }),
    getHistory: (userId) => request(`${API_BASE}/chat/history/${userId}`)
};

export const foodsAPI = {
    getAll: () => request(`${API_BASE}/foods`),
    search: (query) => request(`${API_BASE}/foods/search?q=${encodeURIComponent(query)}`),
    getById: (id) => request(`${API_BASE}/foods/${id}`)
};

export const visionAPI = {
    analyze: async (file) => {
        const formData = new FormData();
        formData.append('file', file);
        const response = await fetch(`${API_BASE}/vision`, { method: 'POST', body: formData });
        if (!response.ok) throw new Error('Vision API failed');
        return response.json();
    },
    analyzeAndLog: async (userId, file) => {
        console.log('📷 Uploading image for user:', userId, 'file:', file.name);
        const formData = new FormData();
        formData.append('file', file);
        try {
            const response = await fetch(`${API_BASE}/vision/analyze/${userId}`, { method: 'POST', body: formData });
            console.log('📷 Response status:', response.status);
            if (!response.ok) {
                const errorText = await response.text();
                console.error('📷 Error response:', errorText);
                throw new Error('Vision API failed');
            }
            const data = await response.json();
            console.log('📷 Response data:', data);
            return data;
        } catch (err) {
            console.error('📷 API error:', err);
            throw err;
        }
    }
};


export const healthAPI = {
    check: () => request(`${API_BASE}/health`)
};

export const analyticsAPI = {
    get: (userId, lang = 'en') => request(`${API_BASE}/analytics/${userId}?lang=${lang}`)
};

export const profileAPI = {
    get: (userId) => request(`${API_BASE}/profile/${userId}`),
    save: (userId, data) => request(`${API_BASE}/profile/${userId}`, { method: 'POST', body: JSON.stringify(data) })
};

export default { authAPI, dashboardAPI, mealsAPI, waterAPI, chatAPI, foodsAPI, visionAPI, healthAPI, analyticsAPI, profileAPI };

