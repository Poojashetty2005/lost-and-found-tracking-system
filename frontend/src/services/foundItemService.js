import api from './api';

const toFormData = (payload) => {
  const formData = new FormData();
  Object.entries(payload).forEach(([key, value]) => {
    if (key === 'images' && Array.isArray(value)) {
      value.forEach((file) => formData.append('images', file));
    } else if (key === 'location' && typeof value === 'object') {
      formData.append('location', JSON.stringify(value));
    } else if (value !== undefined && value !== null) {
      formData.append(key, value);
    }
  });
  return formData;
};

export const foundItemService = {
  list: (params) => api.get('/found-items', { params }),
  getById: (id) => api.get(`/found-items/${id}`),
  create: (payload) =>
    api.post('/found-items', toFormData(payload), { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id, payload) =>
    api.put(`/found-items/${id}`, toFormData(payload), { headers: { 'Content-Type': 'multipart/form-data' } }),
  remove: (id) => api.delete(`/found-items/${id}`),
  removeImage: (id, publicId) => api.delete(`/found-items/${id}/images/${publicId}`),
  matches: (id) => api.get(`/found-items/${id}/matches`),
  mine: () => api.get('/found-items/my/reports'),
};
