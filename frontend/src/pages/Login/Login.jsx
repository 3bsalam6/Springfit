import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Dumbbell, Mail, LockKeyhole, ShieldCheck, UserRound } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { USE_MOCK } from '../../services/authService'
import { HOME_BY_ROLE, ROLES } from '../../utils/roles'
import './Login.css'

function Login() {
  const { login, isAuthenticated, role } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    email: '',
    password: '',
    role: ROLES.ADMIN
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (isAuthenticated) {
    return <Navigate to={HOME_BY_ROLE[role]} replace />
  }

  const updateField = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }))
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const user = await login(form)
      navigate(HOME_BY_ROLE[user.role], { replace: true })
    } catch (err) {
      setError(err.message || 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">

        <div className="login-logo">
          <Dumbbell size={30} />
          <h1>SPRING<span>FIT</span></h1>
        </div>

        <p className="login-subtitle">Sign in to your account</p>

        {USE_MOCK && (
        <div className="login-roles">
          <button
            type="button"
            className={form.role === ROLES.ADMIN ? 'active' : ''}
            onClick={() => updateField('role', ROLES.ADMIN)}
          >
            <ShieldCheck size={17} />
            Admin
          </button>

          <button
            type="button"
            className={form.role === ROLES.CAPTAIN ? 'active' : ''}
            onClick={() => updateField('role', ROLES.CAPTAIN)}
          >
            <UserRound size={17} />
            Captain
          </button>
        </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="login-field">
            <label htmlFor="login-email">Email</label>
            <div className="login-input">
              <Mail size={18} />
              <input
                id="login-email"
                type="email"
                placeholder="you@springfit.com"
                value={form.email}
                onChange={e => updateField('email', e.target.value)}
                required
              />
            </div>
          </div>

          <div className="login-field">
            <label htmlFor="login-password">Password</label>
            <div className="login-input">
              <LockKeyhole size={18} />
              <input
                id="login-password"
                type="password"
                placeholder="Enter your password"
                value={form.password}
                onChange={e => updateField('password', e.target.value)}
                required
              />
            </div>
          </div>

          {error && <div className="login-error">{error}</div>}

          <button type="submit" className="login-submit" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        {USE_MOCK && (
        <p className="login-note">
          Demo mode: any email and password will work.
        </p>
        )}

      </div>
    </div>
  )
}

export default Login