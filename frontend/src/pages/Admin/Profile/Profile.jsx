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
import './Profile.css'

function Profile() {
  const [isEditing, setIsEditing] = useState(false)

  const [profile, setProfile] = useState({
    name: 'Admin User',
    email: 'admin@springfit.com',
    phone: '01012345678',
    role: 'Administrator'
  })

  const [formData, setFormData] = useState(profile)

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSave = (e) => {
    e.preventDefault()
    setProfile(formData)
    setIsEditing(false)
  }

  const handleCancel = () => {
    setFormData(profile)
    setIsEditing(false)
  }

  return (
    <div className="profile-page">

      <div className="profile-heading">
        <div>
          <h1>My Profile</h1>
          <p>Manage your personal information and account settings.</p>
        </div>

        {!isEditing && (
          <button
            className="profile-edit-btn"
            onClick={() => setIsEditing(true)}
          >
            Edit Profile
          </button>
        )}
      </div>

      <div className="profile-content">

        <div className="profile-card">

          <div className="profile-cover"></div>

          <div className="profile-avatar-section">
            <div className="profile-avatar">
              <UserRound size={42} />
              <span className="camera-icon">
                <Camera size={15} />
              </span>
            </div>

            <h2>{profile.name}</h2>
            <p>{profile.role}</p>
            <span className="profile-status">Active Account</span>
          </div>

          <div className="profile-card-footer">
            <div>
              <ShieldCheck size={18} />
              <span>Admin Account</span>
            </div>
            <div>
              <CalendarDays size={18} />
              <span>Member since 2026</span>
            </div>
          </div>

        </div>

        <div className="profile-details-card">

          <div className="profile-section-heading">
            <div>
              <h2>Personal Information</h2>
              <p>Update your personal details here.</p>
            </div>
          </div>

          <form onSubmit={handleSave}>

            <div className="profile-form-grid">

              <div className="profile-field">
                <label>Full Name</label>
                <div className="profile-input-wrapper">
                  <UserRound size={18} />
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    disabled={!isEditing}
                    required
                  />
                </div>
              </div>

              <div className="profile-field">
                <label>Email Address</label>
                <div className="profile-input-wrapper">
                  <Mail size={18} />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    disabled={!isEditing}
                    required
                  />
                </div>
              </div>

              <div className="profile-field">
                <label>Phone Number</label>
                <div className="profile-input-wrapper">
                  <Phone size={18} />
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    disabled={!isEditing}
                    required
                  />
                </div>
              </div>

              <div className="profile-field">
                <label>Role</label>
                <div className="profile-input-wrapper">
                  <ShieldCheck size={18} />
                  <input
                    type="text"
                    value={profile.role}
                    disabled
                  />
                </div>
              </div>

            </div>

            {isEditing && (
              <div className="profile-form-actions">
                <button
                  type="button"
                  className="profile-cancel-btn"
                  onClick={handleCancel}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="profile-save-btn"
                >
                  Save Changes
                </button>
              </div>
            )}

          </form>

          <div className="profile-security">
            <div className="security-icon">
              <LockKeyhole size={21} />
            </div>
            <div>
              <h3>Account Security</h3>
              <p>Keep your account secure by updating your password regularly.</p>
            </div>
            <button
              type="button"
              onClick={() => alert('Change Password will be available soon.')}
            >
              Change Password
            </button>
          </div>

        </div>

      </div>
    </div>
  )
}

export default Profile
