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

export const lostItemService = {
  list: (params) => api.get('/lost-items', { params }),
  getById: (id) => api.get(`/lost-items/${id}`),
  create: (payload) =>
    api.post('/lost-items', toFormData(payload), { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id, payload) =>
    api.put(`/lost-items/${id}`, toFormData(payload), { headers: { 'Content-Type': 'multipart/form-data' } }),
  remove: (id) => api.delete(`/lost-items/${id}`),
  removeImage: (id, publicId) => api.delete(`/lost-items/${id}/images/${publicId}`),
  matches: (id) => api.get(`/lost-items/${id}/matches`),
  mine: () => api.get('/lost-items/my/reports'),
};
