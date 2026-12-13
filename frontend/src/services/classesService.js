import { api } from './apiClient'

const BASE = '/api/classes'

export const classesService = {
  getAll: () => api.get(BASE),

  getById: (id) => api.get(`${BASE}/${id}`),

  async getMine(coachId) {
    const classes = await api.get(BASE)
    if (!coachId) return classes || []
    return (classes || []).filter((item) => item.coachId === coachId)
  },

  create: ({ name, description, startTime, endTime, capacity, price }) =>
    api.post(BASE, { name, description, startTime, endTime, capacity, price }),

  update: (id, { name, description, startTime, endTime, capacity, price }) =>
    api.put(`${BASE}/${id}`, { name, description, startTime, endTime, capacity, price }),

  cancel: (id) => api.delete(`${BASE}/${id}`)
}
