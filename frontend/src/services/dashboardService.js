import { api } from './apiClient'


export const dashboardService = {
  getAdminStats: () => api.get('/api/dashboard/admin'),
  getCaptainDashboard: () => api.get('/api/dashboard/captain')
}
