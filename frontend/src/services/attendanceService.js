import { api } from './apiClient'

export const attendanceService = {
  getMine: () => api.get('/api/attendance/me'),
  checkIn: (sessionId) => api.post('/api/attendance/check-in', { sessionId })
}
