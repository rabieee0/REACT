import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT access token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auto-refresh on 401
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      try {
        const refresh = localStorage.getItem('refresh_token');
        const { data } = await axios.post(`${API_BASE}/auth/token/refresh/`, { refresh });
        localStorage.setItem('access_token', data.access);
        original.headers.Authorization = `Bearer ${data.access}`;
        return api(original);
      } catch {
        localStorage.clear();
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authAPI = {
  login: (credentials) => api.post('/auth/login/', credentials),
  register: (data) => api.post('/auth/register/', data),
  getProfile: () => api.get('/auth/profile/'),
  updateProfile: (data) => api.patch('/auth/profile/', data),
  getDashboard: () => api.get('/auth/dashboard/'),
  getUsers: () => api.get('/auth/users/'),
  updateFCMToken: (token) => api.post('/auth/fcm-token/', { fcm_token: token }),
};

// ─── Modules ─────────────────────────────────────────────────────────────────
export const modulesAPI = {
  list: (params) => api.get('/modules/', { params }),
  get: (id) => api.get(`/modules/${id}/`),
  create: (data) => api.post('/modules/', data),
  update: (id, data) => api.patch(`/modules/${id}/`, data),
  delete: (id) => api.delete(`/modules/${id}/`),
  markViewed: (id, completed = false) => api.post(`/modules/${id}/view/`, { completed }),
  myProgress: () => api.get('/modules/my-progress/'),
};

// ─── Drills ───────────────────────────────────────────────────────────────────
export const drillsAPI = {
  list: (params) => api.get('/drills/', { params }),
  get: (id) => api.get(`/drills/${id}/`),
  create: (data) => api.post('/drills/', data),
  update: (id, data) => api.patch(`/drills/${id}/`, data),
  delete: (id) => api.delete(`/drills/${id}/`),
  join: (id) => api.post(`/drills/${id}/join/`),
  complete: (id, notes = '') => api.post(`/drills/${id}/complete/`, { notes }),
  participants: (id) => api.get(`/drills/${id}/participants/`),
  myDrills: () => api.get('/drills/my/'),
};

// ─── Quizzes ──────────────────────────────────────────────────────────────────
export const quizzesAPI = {
  list: () => api.get('/quizzes/'),
  get: (id) => api.get(`/quizzes/${id}/`),
  create: (data) => api.post('/quizzes/', data),
  update: (id, data) => api.patch(`/quizzes/${id}/`, data),
  delete: (id) => api.delete(`/quizzes/${id}/`),
  addQuestion: (quizId, data) => api.post(`/quizzes/${quizId}/questions/`, data),
  submit: (id, answers) => api.post(`/quizzes/${id}/submit/`, { answers }),
  leaderboard: (id) => api.get(`/quizzes/${id}/leaderboard/`),
  myScores: () => api.get('/quizzes/my-scores/'),
};

// ─── Notifications ────────────────────────────────────────────────────────────
export const notificationsAPI = {
  myNotifications: () => api.get('/notifications/my/'),
  create: (data) => api.post('/notifications/', data),
  allNotifications: () => api.get('/notifications/all/'),
  markRead: (id) => api.post(`/notifications/${id}/read/`),
  markAllRead: () => api.post('/notifications/read-all/'),
};

export default api;
