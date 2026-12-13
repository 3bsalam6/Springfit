import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  CreditCard,
  Dumbbell,
  CalendarCheck,
  UserRound,
  LogOut
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import '../layouts/AdminLayout.css'
import '../components/Sidebar.css'
import '../components/Topbar.css'

const menuItems = [
  { name: 'Memberships', path: '/member', icon: CreditCard, end: true },
  { name: 'Classes', path: '/member/classes', icon: Dumbbell },
  { name: 'My Bookings', path: '/member/bookings', icon: CalendarCheck },
  { name: 'Profile', path: '/member/profile', icon: UserRound }
]

function MemberLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="admin-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <Dumbbell size={28} />
          <h2>SPRING<span>FIT</span></h2>
        </div>

        <p className="menu-title">MEMBER MENU</p>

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

      <main className="admin-main">
        <header className="topbar">
          <div className="topbar-title">
            <h2>Member Portal</h2>
            <p>Browse plans, manage memberships, and book gym classes.</p>
          </div>

          <div className="topbar-actions">
            <div
              className="admin-profile"
              onClick={() => navigate('/member/profile')}
              style={{ cursor: 'pointer' }}
            >
              <div className="profile-icon">
                <UserRound size={20} />
              </div>

              <div>
                <h4>{user?.name}</h4>
                <span>Member</span>
              </div>
            </div>
          </div>
        </header>

        <div className="admin-content">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export default MemberLayout
