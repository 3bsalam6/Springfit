import { api } from './apiClient'

export const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'


const ROLE_MAP = {
  ADMIN: 'admin',
  COACH: 'captain'
}

const MOCK_USERS = {
  admin: { id: 1, name: 'Admin User', role: 'admin' },
  captain: { id: 2, name: 'Tasneem', role: 'captain' }
}

export const authService = {
  async login({ email, password, role }) {
    if (USE_MOCK) {
      await new Promise(resolve => setTimeout(resolve, 400))
      const base = MOCK_USERS[role]
      if (!base) throw new Error('Please select a role.')
      return { ...base, email, token: 'mock-token' }
    }

    
    const { token, user } = await api.post(
      '/api/auth/login',
      { email, password },
      { redirectOn401: false }
    )

    const frontRole = ROLE_MAP[user.role]

    if (!frontRole) {
      throw new Error('This dashboard is for admins and captains only.')
    }

    return {
      id: user.id,
      name: user.fullName,
      email: user.email,
      role: frontRole,
      token
    }
  },

  logout() {
    
  }
}