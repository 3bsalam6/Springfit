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
    <div className="captain-profile-page">

      <div className="captain-profile-heading">
        <div>
          <h1>My Profile</h1>
          <p>Account details loaded from User Service.</p>
        </div>
      </div>

      <div className="captain-profile-content">
        <div className="captain-profile-card">
          <div className="captain-profile-cover"></div>

          <div className="captain-profile-avatar-section">
            <div className="captain-profile-avatar">
              <UserRound size={42} />
            </div>

            <h2>{profile.fullName}</h2>
            <p>{profile.role}</p>
            <span className="captain-profile-status">
              {profile.active ? 'Active Account' : 'Inactive Account'}
            </span>
          </div>

          <div className="captain-profile-card-footer">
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

        <div className="captain-profile-details-card">
          <div className="captain-profile-section-heading">
            <div>
              <h2>Personal Information</h2>
              <p>Read-only view from `/api/users/me`.</p>
            </div>
          </div>

          <div className="captain-profile-form-grid">
            <div className="captain-profile-field">
              <label>Full Name</label>
              <div className="captain-profile-input-wrapper">
                <UserRound size={18} />
                <input type="text" value={profile.fullName || ''} disabled />
              </div>
            </div>

            <div className="captain-profile-field">
              <label>Email Address</label>
              <div className="captain-profile-input-wrapper">
                <Mail size={18} />
                <input type="email" value={profile.email || ''} disabled />
              </div>
            </div>

            <div className="captain-profile-field">
              <label>Role</label>
              <div className="captain-profile-input-wrapper">
                <ShieldCheck size={18} />
                <input type="text" value={profile.role || ''} disabled />
              </div>
            </div>

            <div className="captain-profile-field">
              <label>Status</label>
              <div className="captain-profile-input-wrapper">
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
