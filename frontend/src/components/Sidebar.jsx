import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  CreditCard,
  CalendarDays,
  Dumbbell,
  ClipboardList,
  UserRound,
  LogOut
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

import './Sidebar.css'

const menuItems = [
  { name: 'Dashboard', path: '/admin', icon: LayoutDashboard, end: true },
  { name: 'Users Management', path: '/admin/users', icon: Users },
  { name: 'Captains Management', path: '/admin/captains', icon: Dumbbell },
  { name: 'Membership Plans', path: '/admin/plans', icon: CreditCard },
  { name: 'Subscriptions', path: '/admin/subscriptions', icon: ClipboardList },
  { name: 'Classes', path: '/admin/classes', icon: Dumbbell },
  { name: 'Bookings', path: '/admin/bookings', icon: CalendarDays },
  { name: 'Profile', path: '/admin/profile', icon: UserRound }
]

function Sidebar() {
  const { logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <aside className="sidebar">

      <div className="sidebar-logo">
        <Dumbbell size={28} />
        <h2>SPRING<span>FIT</span></h2>
      </div>

      <p className="menu-title">MENU</p>

      <nav className="sidebar-menu">
        {menuItems.map((item) => {
          const Icon = item.icon

          return (
            <NavLink
              key={item.name}
              to={item.path}
              end={item.end}
              className={({ isActive }) =>
                isActive ? 'menu-item active' : 'menu-item'
              }
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          )
        })}
      </nav>

      <div className="sidebar-bottom">
        <div
          className="menu-item"
          onClick={handleLogout}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && handleLogout()}
          style={{ cursor: 'pointer' }}
        >
          <LogOut size={19} />
          <span>Logout</span>
        </div>
      </div>

    </aside>
  )
}

export default Sidebar