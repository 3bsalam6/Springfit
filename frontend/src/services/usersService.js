import { api } from './apiClient'

function mapUser(user) {
  return {
    ...user,
    name: user.fullName,
    status: user.active ? 'Active' : 'Inactive'
  }
}

export const usersService = {
  async getAll() {
    const users = await api.get('/api/users')
    return (users || []).map(mapUser)
  },

  async getMe() {
    const user = await api.get('/api/users/me')
    return mapUser(user)
  },

  async create({ fullName, email, password }) {
    return api.post('/api/auth/register', { fullName, email, password })
  },

  remove: (id) => api.delete(`/api/users/${id}`)
}
