import { useState } from 'react'
import {
  UserRound,
  Mail,
  Phone,
  ShieldCheck,
  CalendarDays,
  Camera,
  LockKeyhole
} from 'lucide-react'
import { profileService } from '../../../services/profileService'
import { useFetch } from '../../../hooks/useFetch'
import { LoadingState, ErrorState } from '../../../components/StatusMessage'
import './Profile.css'

const emptyPassword = { currentPassword: '', newPassword: '', confirmPassword: '' }

function Profile() {
  const { data: profile, loading, error, reload } = useFetch(
    profileService.getMe,
    null
  )

  const [isEditing, setIsEditing] = useState(false)
  const [formData, setFormData] = useState(null)
  const [saving, setSaving] = useState(false)
  const [actionError, setActionError] = useState('')
  const [message, setMessage] = useState('')

  const [showPassword, setShowPassword] = useState(false)
  const [passwordForm, setPasswordForm] = useState(emptyPassword)
  const [passwordError, setPasswordError] = useState('')

  const startEditing = () => {
    setFormData({
      name: profile.name,
      email: profile.email,
      phone: profile.phone
    })
    setActionError('')
    setMessage('')
    setIsEditing(true)
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setActionError('')

    try {
      await profileService.updateMe(formData)
      await reload()
      setIsEditing(false)
      setMessage('Profile updated successfully.')
    } catch (err) {
      setActionError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    setActionError('')
    setIsEditing(false)
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()
    setPasswordError('')

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('Passwords do not match.')
      return
    }

    setSaving(true)

    try {
      await profileService.changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      })
      setPasswordForm(emptyPassword)
      setShowPassword(false)
      setMessage('Password changed successfully.')
    } catch (err) {
      setPasswordError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <LoadingState text="Loading profile..." />
  if (error) return <ErrorState message={error} onRetry={reload} />
  if (!profile) return null

  const current = isEditing ? formData : profile

  return (
    <div className="captain-profile-page">

      <div className="captain-profile-heading">
        <div>
          <h1>My Profile</h1>
          <p>Manage your personal information and account settings.</p>
        </div>

        {!isEditing && (
          <button
            className="captain-profile-edit-btn"
            onClick={startEditing}
          >
            Edit Profile
          </button>
        )}
      </div>

      {message && (
        <p style={{ color: '#2ecc71', margin: '0 0 14px' }}>{message}</p>
      )}

      <div className="captain-profile-content">

        <div className="captain-profile-card">

          <div className="captain-profile-cover"></div>

          <div className="captain-profile-avatar-section">
            <div className="captain-profile-avatar">
              <UserRound size={42} />
              <span className="captain-camera-icon">
                <Camera size={15} />
              </span>
            </div>

            <h2>{profile.name}</h2>
            <p>{profile.role || 'Fitness Captain'}</p>
            <span className="captain-profile-status">Active Account</span>
          </div>

          <div className="captain-profile-card-footer">
            <div>
              <ShieldCheck size={18} />
              <span>Captain Account</span>
            </div>
            {profile.memberSince && (
              <div>
                <CalendarDays size={18} />
                <span>Member since {profile.memberSince}</span>
              </div>
            )}
          </div>

        </div>

        <div className="captain-profile-details-card">

          <div className="captain-profile-section-heading">
            <div>
              <h2>Personal Information</h2>
              <p>Update your personal details here.</p>
            </div>
          </div>

          <form onSubmit={handleSave}>

            <div className="captain-profile-form-grid">

              <div className="captain-profile-field">
                <label htmlFor="profile-name">Full Name</label>
                <div className="captain-profile-input-wrapper">
                  <UserRound size={18} />
                  <input
                    id="profile-name"
                    type="text"
                    name="name"
                    value={current.name || ''}
                    onChange={handleChange}
                    disabled={!isEditing}
                    required
                  />
                </div>
              </div>

              <div className="captain-profile-field">
                <label htmlFor="profile-email">Email Address</label>
                <div className="captain-profile-input-wrapper">
                  <Mail size={18} />
                  <input
                    id="profile-email"
                    type="email"
                    name="email"
                    value={current.email || ''}
                    onChange={handleChange}
                    disabled={!isEditing}
                    required
                  />
                </div>
              </div>

              <div className="captain-profile-field">
                <label htmlFor="profile-phone">Phone Number</label>
                <div className="captain-profile-input-wrapper">
                  <Phone size={18} />
                  <input
                    id="profile-phone"
                    type="tel"
                    name="phone"
                    value={current.phone || ''}
                    onChange={handleChange}
                    disabled={!isEditing}
                    required
                  />
                </div>
              </div>

              <div className="captain-profile-field">
                <label htmlFor="profile-role">Role</label>
                <div className="captain-profile-input-wrapper">
                  <ShieldCheck size={18} />
                  <input
                    id="profile-role"
                    type="text"
                    value={profile.role || 'Fitness Captain'}
                    disabled
                  />
                </div>
              </div>

            </div>

            {actionError && (
              <p style={{ color: '#ff6b6b' }}>{actionError}</p>
            )}

            {isEditing && (
              <div className="captain-profile-form-actions">
                <button
                  type="button"
                  className="captain-profile-cancel-btn"
                  onClick={handleCancel}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="captain-profile-save-btn"
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            )}

          </form>

          <div className="captain-profile-security">
            <div className="captain-security-icon">
              <LockKeyhole size={21} />
            </div>
            <div>
              <h3>Account Security</h3>
              <p>Keep your account secure by updating your password regularly.</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setPasswordError('')
                setShowPassword(!showPassword)
              }}
            >
              {showPassword ? 'Cancel' : 'Change Password'}
            </button>
          </div>

          {showPassword && (
            <form onSubmit={handlePasswordSubmit}>
              <div className="captain-profile-form-grid">

                <div className="captain-profile-field">
                  <label htmlFor="current-password">Current Password</label>
                  <div className="captain-profile-input-wrapper">
                    <LockKeyhole size={18} />
                    <input
                      id="current-password"
                      type="password"
                      value={passwordForm.currentPassword}
                      onChange={e => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="captain-profile-field">
                  <label htmlFor="new-password">New Password</label>
                  <div className="captain-profile-input-wrapper">
                    <LockKeyhole size={18} />
                    <input
                      id="new-password"
                      type="password"
                      value={passwordForm.newPassword}
                      onChange={e => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                      minLength={6}
                      required
                    />
                  </div>
                </div>

                <div className="captain-profile-field">
                  <label htmlFor="confirm-password">Confirm Password</label>
                  <div className="captain-profile-input-wrapper">
                    <LockKeyhole size={18} />
                    <input
                      id="confirm-password"
                      type="password"
                      value={passwordForm.confirmPassword}
                      onChange={e => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                      required
                    />
                  </div>
                </div>

              </div>

              {passwordError && (
                <p style={{ color: '#ff6b6b' }}>{passwordError}</p>
              )}

              <div className="captain-profile-form-actions">
                <button
                  type="submit"
                  className="captain-profile-save-btn"
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Update Password'}
                </button>
              </div>
            </form>
          )}

        </div>

      </div>
    </div>
  )
}

export default Profile