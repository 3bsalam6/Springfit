import { UserRound } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './Topbar.css'

function Topbar() {
  const navigate = useNavigate()
  const { user } = useAuth()

  return (
    <header className="topbar">
      <div className="topbar-title">
        <h2>Gym Management System</h2>
        <p>Welcome back! Here's what's happening today.</p>
      </div>

      <div className="topbar-actions">
        <div
          className="admin-profile"
          onClick={() => navigate('/admin/profile')}
          style={{ cursor: 'pointer' }}
        >
          <div className="profile-icon">
            <UserRound size={20} />
          </div>

          <div>
            <h4>{user?.name}</h4>
            <span>Administrator</span>
          </div>
        </div>
      </div>
    </header>
  )
}

export default Topbar