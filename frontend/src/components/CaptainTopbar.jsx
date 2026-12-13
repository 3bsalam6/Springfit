import { ChevronDown } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getInitials } from '../utils/roles'
import './CaptainTopbar.css'

function CaptainTopbar() {
  const navigate = useNavigate()
  const { user } = useAuth()

  return (
    <header className="captain-topbar">
      <div className="captain-topbar-heading">
        <span>CAPTAIN PORTAL</span>
        <h2>Welcome Back, {user?.name}</h2>
      </div>

      <div className="captain-topbar-actions">
        <button
          className="captain-topbar-profile"
          onClick={() => navigate('/captain/profile')}
        >
          <div className="captain-topbar-avatar">{getInitials(user?.name)}</div>

          <div className="captain-topbar-user">
            <strong>{user?.name}</strong>
            <span>Captain</span>
          </div>

          <ChevronDown size={16} />
        </button>
      </div>
    </header>
  )
}

export default CaptainTopbar