import { api } from './apiClient'

export const profileService = {
  getMe: () => api.get('/api/profile/me'),
  updateMe: (data) => api.put('/api/profile/me', data),
  changePassword: (data) => api.post('/api/profile/change-password', data)
}
