export const ROLES = {
  ADMIN: 'admin',
  CAPTAIN: 'captain'
}

export const HOME_BY_ROLE = {
  admin: '/admin',
  captain: '/captain'
}

export const getInitials = (name = '') =>
  name.split(' ').map(part => part[0]).slice(0, 2).join('').toUpperCase()