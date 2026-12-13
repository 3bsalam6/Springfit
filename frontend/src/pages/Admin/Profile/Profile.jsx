import {
  UserRound,
  Mail,
  ShieldCheck,
  Hash
} from 'lucide-react'
import { profileService } from '../../../services/profileService'
import { useFetch } from '../../../hooks/useFetch'
import { LoadingState, ErrorState } from '../../../components/StatusMessage'
import './Profile.css'

function Profile() {
  const { data: profile, loading, error, reload } = useFetch(
    profileService.getMe,
    null
  )

  if (loading) return <LoadingState text="Loading profile..." />
  if (error) return <ErrorState message={error} onRetry={reload} />
  if (!profile) return null

  return (
    <div className="profile-page">

      <div className="profile-heading">
        <div>
          <h1>My Profile</h1>
          <p>Account details loaded from User Service.</p>
        </div>
      </div>

      <div className="profile-content">

        <div className="profile-card">
          <div className="profile-cover"></div>

          <div className="profile-avatar-section">
            <div className="profile-avatar">
              <UserRound size={42} />
            </div>

            <h2>{profile.fullName}</h2>
            <p>{profile.role}</p>
            <span className="profile-status">
              {profile.active ? 'Active Account' : 'Inactive Account'}
            </span>
          </div>

          <div className="profile-card-footer">
            <div>
              <ShieldCheck size={18} />
              <span>{profile.role} Account</span>
            </div>
            <div>
              <Hash size={18} />
              <span>User ID #{profile.id}</span>
            </div>
          </div>
        </div>

        <div className="profile-details-card">
          <div className="profile-section-heading">
            <div>
              <h2>Personal Information</h2>
              <p>Read-only view from `/api/users/me`.</p>
            </div>
          </div>

          <div className="profile-form-grid">
            <div className="profile-field">
              <label>Full Name</label>
              <div className="profile-input-wrapper">
                <UserRound size={18} />
                <input type="text" value={profile.fullName || ''} disabled />
              </div>
            </div>

            <div className="profile-field">
              <label>Email Address</label>
              <div className="profile-input-wrapper">
                <Mail size={18} />
                <input type="email" value={profile.email || ''} disabled />
              </div>
            </div>

            <div className="profile-field">
              <label>Role</label>
              <div className="profile-input-wrapper">
                <ShieldCheck size={18} />
                <input type="text" value={profile.role || ''} disabled />
              </div>
            </div>

            <div className="profile-field">
              <label>Account Status</label>
              <div className="profile-input-wrapper">
                <Hash size={18} />
                <input type="text" value={profile.active ? 'Active' : 'Inactive'} disabled />
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}

export default Profile
