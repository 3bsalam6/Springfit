import { usersService } from './usersService'
import { subscriptionsService } from './subscriptionsService'
import { classesService } from './classesService'
import { bookingsService } from './bookingsService'

export const dashboardService = {
  async getAdminDashboard() {
    const [users, subscriptions, classes, bookings] = await Promise.all([
      usersService.getAll(),
      subscriptionsService.getAll(),
      classesService.getAll(),
      bookingsService.getAll()
    ])

    const activeUsers = users.filter((u) => u.active).length
    const activeSubscriptions = subscriptions.filter((s) => s.status === 'ACTIVE').length
    const activeClasses = (classes || []).filter((c) => c.status === 'ACTIVE').length
    const confirmedBookings = (bookings || []).filter((b) => b.status === 'CONFIRMED').length

    return {
      totalUsers: users.length,
      activeUsers,
      activeSubscriptions,
      scheduledClasses: activeClasses,
      confirmedBookings,
      totalBookings: (bookings || []).length,
      classesByStatus: ['ACTIVE', 'CANCELLED'].map((status) => ({
        name: status,
        count: (classes || []).filter((c) => c.status === status).length
      }))
    }
  },

  async getCaptainDashboard(coachId) {
    const myClasses = await classesService.getMine(coachId)
    const bookingLists = await Promise.all(
      myClasses.map((c) => bookingsService.getByClass(c.id).catch(() => []))
    )

    const activeClasses = myClasses.filter((c) => c.status === 'ACTIVE')
    const cancelledClasses = myClasses.filter((c) => c.status === 'CANCELLED')
    const totalBooked = myClasses.reduce((sum, c) => sum + Number(c.bookedCount || 0), 0)
    const confirmedBookings = bookingLists
      .flat()
      .filter((b) => b.status === 'CONFIRMED').length

    return {
      totalClasses: myClasses.length,
      scheduledCount: activeClasses.length,
      cancelledCount: cancelledClasses.length,
      activeMembers: totalBooked,
      confirmedBookings,
      todayClasses: activeClasses
    }
  }
}
