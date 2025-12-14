import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  verify: () => api.get('/auth/verify')
};

// User API
export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
  getHistory: () => api.get('/users/history'),
  getAllUsers: () => api.get('/users/admin/users'),
  updateUserRole: (userId, data) => api.put(`/users/role/${userId}`, data)
};

// Plans API
export const planAPI = {
  getAll: () => api.get('/plans'),
  getById: (id) => api.get(`/plans/${id}`),
  enroll: (id, data) => api.post(`/plans/${id}/enroll`, data),
  getEnrolled: () => api.get('/plans/my/enrolled'),
  createCustom: (data) => api.post('/plans/custom', data),
  parseFile: (file) => {
    const formData = new FormData();
    formData.append('planFile', file);
    return api.post('/files/parse-file', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  }
};

// Progress API
export const progressAPI = {
  getToday: (userPlanId) => api.get(`/progress/today/${userPlanId}`),
  complete: (progressId, data) => api.post(`/progress/complete/${progressId}`, data),
  getPlanProgress: (userPlanId) => api.get(`/progress/plan/${userPlanId}`)
};

// Group API
export const groupAPI = {
  create: (data) => api.post('/groups', data),
  getMy: () => api.get('/groups/my'),
  getById: (id) => api.get(`/groups/${id}`),
  addMember: (id, data) => api.post(`/groups/${id}/members`, data),
  getProgress: (id) => api.get(`/groups/${id}/progress`)
};

// Mentor API
export const mentorAPI = {
  assignMentor: (groupId, userId) => api.post(`/mentors/${groupId}/mentors/${userId}`),
  removeMentor: (groupId, userId) => api.delete(`/mentors/${groupId}/mentors/${userId}`),
  getGroupMentors: (groupId) => api.get(`/mentors/${groupId}/mentors`),
  getFamilyGroupsWithMentors: () => api.get('/mentors/family-with-mentors')
};

// Notes API
export const noteAPI = {
  create: (data) => api.post('/notes', data),
  getAll: (params) => api.get('/notes', { params }),
  update: (id, data) => api.put(`/notes/${id}`, data),
  delete: (id) => api.delete(`/notes/${id}`)
};

// Badges API
export const badgeAPI = {
  getAll: () => api.get('/badges'),
  getMy: () => api.get('/badges/my'),
  getLeaderboard: (params) => api.get('/badges/leaderboard', { params }),
  getStreak: () => api.get('/badges/streak')
};

// Discussion API
export const discussionAPI = {
  getTopics: (params) => api.get('/discussions', { params }),
  createTopic: (data) => api.post('/discussions', data),
  getTopic: (id) => api.get(`/discussions/${id}`),
  addComment: (id, data) => api.post(`/discussions/${id}/comments`, data)
};

// Prayer API
export const prayerAPI = {
  getRequests: (params) => api.get('/prayers', { params }),
  create: (data) => api.post('/prayers', data),
  pray: (id) => api.post(`/prayers/${id}/pray`),
  markAnswered: (id) => api.put(`/prayers/${id}/answered`)
};

// Notification API
export const notificationAPI = {
  getAll: () => api.get('/notifications'),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
  getPreferences: () => api.get('/notifications/preferences'),
  updatePreferences: (data) => api.put('/notifications/preferences', data),
  subscribe: (data) => api.post('/notifications/subscribe')
};

// Analytics API
export const analyticsAPI = {
  getDashboard: (params) => api.get('/analytics/dashboard', { params }),
  export: (params) => api.get('/analytics/export', { params }),
  getInsights: (params) => api.get('/analytics/insights', { params })
};

export default api;
