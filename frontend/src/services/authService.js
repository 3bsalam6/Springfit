import { api } from './apiClient'

const ROLE_MAP = {
  ADMIN: 'admin',
  COACH: 'captain',
  MEMBER: 'member'
}

function mapAuthResponse(data) {
  const frontRole = ROLE_MAP[data.user?.role]
  if (!frontRole) {
    throw new Error('Unsupported user role.')
  }

  return {
    id: data.user.id,
    name: data.user.fullName,
    email: data.user.email,
    role: frontRole,
    backendRole: data.user.role,
    active: data.user.active,
    token: data.token
  }
}

export const authService = {
  async login({ email, password }) {
    const data = await api.post(
      '/api/auth/login',
      { email, password },
      { redirectOn401: false }
    )
    return mapAuthResponse(data)
  },

  async register({ fullName, email, password }) {
    const data = await api.post(
      '/api/auth/register',
      { fullName, email, password },
      { redirectOn401: false }
    )
    return mapAuthResponse(data)
  },

  logout() {}
}
