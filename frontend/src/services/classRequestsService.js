import { api } from './apiClient'


const BASE = '/api/class-requests'

export const classRequestsService = {

  getMine: () => api.get(`${BASE}/me`),
  create: (data) => api.post(BASE, data),
  remove: (id) => api.delete(`${BASE}/${id}`),
 
  decide: (id, decision, response) =>
    api.patch(`${BASE}/${id}/decision`, { decision, response })
}
