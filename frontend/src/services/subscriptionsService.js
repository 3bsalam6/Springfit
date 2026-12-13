import { api } from './apiClient'

const BASE = '/api/subscriptions'

export const subscriptionsService = {
  getAll: () => api.get(BASE),
  create: (data) => api.post(BASE, data),
  update: (id, data) => api.put(`${BASE}/${id}`, data),
  remove: (id) => api.delete(`${BASE}/${id}`)
}
