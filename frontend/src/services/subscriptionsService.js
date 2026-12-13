import { api } from './apiClient'
import { usersService } from './usersService'

const BASE = '/api/memberships'

export const subscriptionsService = {
  getByUser: (userId) => api.get(`${BASE}/user/${userId}`),

  hasActive: (userId) => api.get(`${BASE}/user/${userId}/active`),

  async getAll() {
    const users = await usersService.getAll()
    const lists = await Promise.all(
      users.map(async (user) => {
        const items = await api.get(`${BASE}/user/${user.id}`).catch(() => [])
        return (items || []).map((item) => ({
          ...item,
          memberId: item.userId,
          memberName: user.fullName,
          memberEmail: user.email
        }))
      })
    )
    return lists.flat()
  },

  subscribe: ({ userId, planId }) => api.post(BASE, { userId, planId }),

  cancel: (membershipId) => api.patch(`${BASE}/${membershipId}/cancel`),

  renew: (membershipId) => api.patch(`${BASE}/${membershipId}/renew`)
}
