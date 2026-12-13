import { api } from './apiClient'


const BASE = '/api/captains'

export const captainsService = {
  getAll: () => api.get(BASE),
  create: (data) => api.post(BASE, data),
  update: (id, data) => api.put(`${BASE}/${id}`, data),
  remove: (id) => api.delete(`${BASE}/${id}`),
  setStatus: (id, status) => api.patch(`${BASE}/${id}/status`, { status }),
  getAttendance: (id) => api.get(`${BASE}/${id}/attendance`),
  getRequests: (id) => api.get(`${BASE}/${id}/class-requests`)
}
