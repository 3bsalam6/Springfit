import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Dumbbell, Mail, LockKeyhole, UserRound, LogIn, UserPlus } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { HOME_BY_ROLE } from '../../utils/roles'
import './Login.css'

function Login() {
  const { login, register, isAuthenticated, role } = useAuth()
  const navigate = useNavigate()

  const [mode, setMode] = useState('login')
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  if (isAuthenticated && HOME_BY_ROLE[role]) {
    return <Navigate to={HOME_BY_ROLE[role]} replace />
  }

  const updateField = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }))
    setError('')
  }

  const switchMode = (nextMode) => {
    setMode(nextMode)
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const user =
        mode === 'register'
          ? await register({
              fullName: form.fullName.trim(),
              email: form.email.trim(),
              password: form.password
            })
          : await login({
              email: form.email.trim(),
              password: form.password
            })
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

        <p className="login-subtitle">
          {mode === 'login' ? 'Sign in to your account' : 'Create your member account'}
        </p>

        <div className="login-roles">
          <button
            type="button"
            className={mode === 'login' ? 'active' : ''}
            onClick={() => switchMode('login')}
          >
            <LogIn size={17} />
            Sign In
          </button>

          <button
            type="button"
            className={mode === 'register' ? 'active' : ''}
            onClick={() => switchMode('register')}
          >
            <UserPlus size={17} />
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <div className="login-field">
              <label htmlFor="login-name">Full Name</label>
              <div className="login-input">
                <UserRound size={18} />
                <input
                  id="login-name"
                  type="text"
                  placeholder="Ahmed Mohamed"
                  value={form.fullName}
                  onChange={e => updateField('fullName', e.target.value)}
                  minLength={2}
                  maxLength={100}
                  required
                />
              </div>
            </div>
          )}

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
                placeholder={mode === 'register' ? 'Minimum 8 characters' : 'Enter your password'}
                value={form.password}
                onChange={e => updateField('password', e.target.value)}
                minLength={mode === 'register' ? 8 : undefined}
                required
              />
            </div>
          </div>

          {error && <div className="login-error">{error}</div>}

          <button type="submit" className="login-submit" disabled={loading}>
            {loading
              ? mode === 'register' ? 'Creating account...' : 'Signing in...'
              : mode === 'register' ? 'Create Account' : 'Sign In'}
          </button>
        </form>

      </div>
    </div>
  )
}

export default Login
