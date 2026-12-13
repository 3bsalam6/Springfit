import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  CalendarDays,
  ClipboardList,
  ClipboardCheck,
  UserRound,
  Dumbbell,
  LogOut
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getInitials } from '../utils/roles'
import './CaptainSidebar.css'

const menuItems = [
  { name: 'Dashboard', path: '/captain', icon: LayoutDashboard, end: true },
  { name: 'My Classes', path: '/captain/classes', icon: CalendarDays },
  { name: 'Class Requests', path: '/captain/requests', icon: ClipboardList },
  { name: 'Attendance', path: '/captain/attendance', icon: ClipboardCheck },
  { name: 'Profile', path: '/captain/profile', icon: UserRound }
]

function CaptainSidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <aside className="captain-sidebar">
      <div className="captain-brand">
        <div className="captain-brand-icon">
          <Dumbbell size={23} />
        </div>

        <div className="captain-brand-info">
          <h2>SPRINGFIT</h2>
          <span>FITNESS CLUB</span>
        </div>
      </div>

      <div className="captain-role">
        <span className="captain-role-dot"></span>
        Captain Workspace
      </div>

      <nav className="captain-nav">
        <p className="captain-nav-label">WORKSPACE</p>

        {menuItems.slice(0, 4).map((item) => {
          const Icon = item.icon

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              className={({ isActive }) =>
                `captain-nav-link ${isActive ? 'active' : ''}`
              }
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          )
        })}

        <p className="captain-nav-label account-label">ACCOUNT</p>

        {menuItems.slice(4).map((item) => {
          const Icon = item.icon

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `captain-nav-link ${isActive ? 'active' : ''}`
              }
            >
              <Icon size={19} />
              <span>{item.name}</span>
            </NavLink>
          )
        })}
      </nav>

      <div className="captain-sidebar-bottom">
        <div className="captain-sidebar-user">
          <div className="captain-user-avatar">{getInitials(user?.name)}</div>

          <div className="captain-user-info">
            <strong>{user?.name}</strong>
            <span>Fitness Captain</span>
          </div>
        </div>

        <button className="captain-logout" onClick={handleLogout}>
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  )
}

export default CaptainSidebar