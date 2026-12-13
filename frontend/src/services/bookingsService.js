import { api } from './apiClient'

const BASE = '/api/bookings'

export const bookingsService = {
  getAll: () => api.get(BASE),

  getById: (id) => api.get(`${BASE}/${id}`),

  getByClass: (classId) => api.get(`${BASE}/class/${classId}`),

  create: (classId) => api.post(BASE, { classId }),

  cancel: (id) => api.patch(`${BASE}/${id}/cancel`)
}
