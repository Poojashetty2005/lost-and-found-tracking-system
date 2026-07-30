import api from './api';

export const categoryService = {
  list: () => api.get('/categories'),
  create: (payload) => api.post('/categories', payload),
  update: (id, payload) => api.put(`/categories/${id}`, payload),
  remove: (id) => api.delete(`/categories/${id}`),
};

export const notificationService = {
  list: (params) => api.get('/notifications', { params }),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
  remove: (id) => api.delete(`/notifications/${id}`),
};

export const userService = {
  updateProfile: (payload) => api.put('/users/profile', payload),
  uploadAvatar: (file) => {
    const formData = new FormData();
    formData.append('avatar', file);
    return api.post('/users/avatar', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
  changePassword: (payload) => api.put('/users/change-password', payload),
  toggleBookmark: (itemType, itemId) => api.post('/users/bookmarks', { itemType, itemId }),
  getBookmarks: () => api.get('/users/bookmarks'),
  getActivity: () => api.get('/users/activity'),
};

export const adminService = {
  getUsers: (params) => api.get('/admin/users', { params }),
  setUserStatus: (id, isActive) => api.put(`/admin/users/${id}/status`, { isActive }),
  setUserRole: (id, role) => api.put(`/admin/users/${id}/role`, { role }),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  deleteReport: (itemType, id) => api.delete(`/admin/reports/${itemType}/${id}`),
  getDashboardStats: () => api.get('/admin/analytics/dashboard'),
  getDatabaseStats: () => api.get('/admin/analytics/database'),
  exportReportsCsv: (type) => api.get('/admin/reports/export', { params: { type }, responseType: 'blob' }),
};
