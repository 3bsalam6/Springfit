import { api } from './apiClient'

export const profileService = {
  getMe: () => api.get('/api/users/me')
}
