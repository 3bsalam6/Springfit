import { api } from './apiClient'

const BASE = '/api/membership-plans'

function mapPlan(plan) {
  return {
    ...plan,
    status: plan.active ? 'Active' : 'Inactive',
    duration: `${plan.durationInDays} days`
  }
}

export const plansService = {
  async getAll() {
    const plans = await api.get(BASE)
    return (plans || []).map(mapPlan)
  },

  async getById(id) {
    const plan = await api.get(`${BASE}/${id}`)
    return mapPlan(plan)
  },

  async create({ name, price, durationInDays }) {
    const plan = await api.post(BASE, { name, price, durationInDays })
    return mapPlan(plan)
  },

  async update(id, { name, price, durationInDays }) {
    const plan = await api.put(`${BASE}/${id}`, { name, price, durationInDays })
    return mapPlan(plan)
  },

  deactivate: (id) => api.patch(`${BASE}/${id}/deactivate`)
}
