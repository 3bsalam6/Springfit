export const ROLES = {
  ADMIN: 'admin',
  CAPTAIN: 'captain',
  MEMBER: 'member'
}

export const HOME_BY_ROLE = {
  admin: '/admin',
  captain: '/captain',
  member: '/member'
}

export const getInitials = (name = '') =>
  name.split(' ').filter(Boolean).map(part => part[0]).slice(0, 2).join('').toUpperCase()
