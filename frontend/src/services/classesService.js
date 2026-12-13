import { api } from './apiClient'
const BASE = '/api/classes'

export const classesService = {
  getAll: () => api.get(BASE),
  create: (data) => api.post(BASE, data),
  update: (id, data) => api.put(`${BASE}/${id}`, data),
  remove: (id) => api.delete(`${BASE}/${id}`),
  
  getSessions: () => api.get('/api/sessions'),

  getMine: () => api.get(`${BASE}/me`)
}