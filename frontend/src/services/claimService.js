import api from './api';

const toFormData = (payload) => {
  const formData = new FormData();
  Object.entries(payload).forEach(([key, value]) => {
    if (key === 'proofImages' && Array.isArray(value)) {
      value.forEach((file) => formData.append('proofImages', file));
    } else if (value !== undefined && value !== null) {
      formData.append(key, value);
    }
  });
  return formData;
};

export const claimService = {
  create: (payload) =>
    api.post('/claims', toFormData(payload), { headers: { 'Content-Type': 'multipart/form-data' } }),
  list: (params) => api.get('/claims', { params }),
  getById: (id) => api.get(`/claims/${id}`),
  verify: (id, note) => api.put(`/claims/${id}/verify`, { note }),
  decide: (id, decision, note) => api.put(`/claims/${id}/decision`, { decision, note }),
  mySubmitted: () => api.get('/claims/my/submitted'),
  myReceived: () => api.get('/claims/my/received'),
};
