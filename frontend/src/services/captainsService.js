import { usersService } from './usersService'
import { classesService } from './classesService'

export const captainsService = {
  async getAll() {
    const [users, classes] = await Promise.all([
      usersService.getAll(),
      classesService.getAll()
    ])

    return users
      .filter((user) => user.role === 'COACH')
      .map((coach) => ({
        ...coach,
        classes: (classes || []).filter((c) => c.coachId === coach.id)
      }))
  },

  remove: (id) => usersService.remove(id)
}
