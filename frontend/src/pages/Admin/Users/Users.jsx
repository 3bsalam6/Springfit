import { useState } from 'react'
import {
  Search, Plus, Eye, Trash2, X,
  Users, UserCheck, UserX, ShieldCheck, Mail
} from 'lucide-react'
import { usersService } from '../../../services/usersService'
import { useFetch } from '../../../hooks/useFetch'
import { LoadingState, ErrorState } from '../../../components/StatusMessage'
import './Users.css'

const emptyForm = {
  fullName: '',
  email: '',
  password: ''
}

function UsersPage() {
  const {
    data: users,
    loading,
    error,
    reload
  } = useFetch(usersService.getAll)

  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('All')

  const [modalType, setModalType] = useState(null)
  const [selectedUser, setSelectedUser] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [deleteId, setDeleteId] = useState(null)

  const [saving, setSaving] = useState(false)
  const [actionError, setActionError] = useState('')

  const activeUsers = users.filter(u => u.active).length
  const inactiveUsers = users.length - activeUsers
  const coachCount = users.filter(u => u.role === 'COACH').length

  const filteredUsers = users.filter(user => {
    const q = search.toLowerCase()
    const matchesSearch =
      user.fullName?.toLowerCase().includes(q) ||
      user.email?.toLowerCase().includes(q)

    const matchesFilter =
      roleFilter === 'All' || user.role === roleFilter

    return matchesSearch && matchesFilter
  })

  const closeModal = () => {
    setModalType(null)
    setActionError('')
  }

  const openAddModal = () => {
    setSelectedUser(null)
    setFormData(emptyForm)
    setErrors({})
    setActionError('')
    setModalType('add')
  }

  const openViewModal = (user) => {
    setSelectedUser(user)
    setModalType('view')
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    setErrors(prev => ({ ...prev, [name]: '' }))
  }

  const validateForm = () => {
    const newErrors = {}
    if (!formData.fullName.trim() || formData.fullName.trim().length < 2) {
      newErrors.fullName = 'Full name must be at least 2 characters'
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = 'Enter a valid email'
    }
    if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters'
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm()) return

    setSaving(true)
    setActionError('')

    try {
      await usersService.create({
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        password: formData.password
      })
      closeModal()
      setFormData(emptyForm)
      await reload()
    } catch (err) {
      setActionError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    setSaving(true)
    setActionError('')

    try {
      await usersService.remove(deleteId)
      setDeleteId(null)
      await reload()
    } catch (err) {
      setActionError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const renderTableBody = () => {
    if (loading) {
      return (
        <tr>
          <td colSpan="5"><LoadingState text="Loading users..." /></td>
        </tr>
      )
    }

    if (error) {
      return (
        <tr>
          <td colSpan="5"><ErrorState message={error} onRetry={reload} /></td>
        </tr>
      )
    }

    if (filteredUsers.length === 0) {
      return (
        <tr>
          <td colSpan="5" className="no-members">
            No users found
          </td>
        </tr>
      )
    }

    return filteredUsers.map(user => (
      <tr key={user.id}>
        <td>
          <div className="member-info">
            <div className="member-avatar">
              {user.fullName?.charAt(0).toUpperCase()}
            </div>
            <div>
              <strong>{user.fullName}</strong>
              <span>{user.email}</span>
            </div>
          </div>
        </td>

        <td>#{user.id}</td>
        <td>
          <span className={`plan-badge ${user.role?.toLowerCase()}`}>
            {user.role}
          </span>
        </td>
        <td>
          <span className={`status-badge ${user.status?.toLowerCase()}`}>
            {user.status}
          </span>
        </td>

        <td>
          <div className="user-actions">
            <button
              title="View"
              className="view-action"
              onClick={() => openViewModal(user)}
            >
              <Eye size={17} />
            </button>

            <button
              title="Delete"
              className="delete-action"
              onClick={() => {
                setActionError('')
                setDeleteId(user.id)
              }}
            >
              <Trash2 size={17} />
            </button>
          </div>
        </td>
      </tr>
    ))
  }

  return (
    <div className="users-page">

      <div className="users-header">
        <div>
          <h1>Users Management</h1>
          <p>Manage all registered SpringFit accounts</p>
        </div>

        <button className="add-user-btn" onClick={openAddModal}>
          <Plus size={18} />
          Register Member
        </button>
      </div>

      <div className="users-stats">

        <div className="user-stat-card">
          <div className="stat-icon orange"><Users /></div>
          <div>
            <p>Total Users</p>
            <h2>{users.length}</h2>
          </div>
        </div>

        <div className="user-stat-card">
          <div className="stat-icon green"><UserCheck /></div>
          <div>
            <p>Active Users</p>
            <h2>{activeUsers}</h2>
          </div>
        </div>

        <div className="user-stat-card">
          <div className="stat-icon red"><UserX /></div>
          <div>
            <p>Inactive Users</p>
            <h2>{inactiveUsers}</h2>
          </div>
        </div>

        <div className="user-stat-card">
          <div className="stat-icon blue"><ShieldCheck /></div>
          <div>
            <p>Coaches</p>
            <h2>{coachCount}</h2>
          </div>
        </div>

      </div>

      <div className="users-toolbar">

        <div className="users-search">
          <Search size={19} />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <select
          className="users-filter"
          value={roleFilter}
          onChange={e => setRoleFilter(e.target.value)}
        >
          <option value="All">All Roles</option>
          <option value="MEMBER">Member</option>
          <option value="COACH">Coach</option>
          <option value="ADMIN">Admin</option>
        </select>

      </div>

      <div className="users-table-container">
        <table className="users-table">
          <thead>
            <tr>
              <th>User</th>
              <th>ID</th>
              <th>Role</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>{renderTableBody()}</tbody>
        </table>
      </div>

      {modalType === 'add' && (
        <div className="users-modal-overlay" onClick={closeModal}>
          <div className="users-modal" onClick={e => e.stopPropagation()}>

            <div className="modal-header">
              <div>
                <h2>Register Member</h2>
                <p>Creates a new MEMBER account via Auth API</p>
              </div>
              <button className="modal-close" onClick={closeModal}>
                <X />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="member-name">Full Name</label>
                <input
                  id="member-name"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleInputChange}
                  placeholder="Ahmed Mohamed"
                />
                {errors.fullName && <small>{errors.fullName}</small>}
              </div>

              <div className="form-group">
                <label htmlFor="member-email">Email Address</label>
                <input
                  id="member-email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="example@email.com"
                />
                {errors.email && <small>{errors.email}</small>}
              </div>

              <div className="form-group">
                <label htmlFor="member-password">Password</label>
                <input
                  id="member-password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="Minimum 8 characters"
                />
                {errors.password && <small>{errors.password}</small>}
              </div>

              {actionError && (
                <div className="form-group">
                  <small>{actionError}</small>
                </div>
              )}

              <div className="modal-actions">
                <button type="button" className="cancel-btn" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="save-btn" disabled={saving}>
                  {saving ? 'Registering...' : 'Register Member'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {modalType === 'view' && selectedUser && (
        <div className="users-modal-overlay" onClick={closeModal}>
          <div className="users-modal view-modal" onClick={e => e.stopPropagation()}>

            <div className="modal-header">
              <div>
                <h2>User Details</h2>
                <p>Account information</p>
              </div>
              <button className="modal-close" onClick={closeModal}>
                <X />
              </button>
            </div>

            <div className="view-member-profile">
              <div className="view-member-avatar">
                {selectedUser.fullName?.charAt(0).toUpperCase()}
              </div>
              <h3>{selectedUser.fullName}</h3>
              <span className={`status-badge ${selectedUser.status?.toLowerCase()}`}>
                {selectedUser.status}
              </span>
            </div>

            <div className="member-details-list">
              <div>
                <Mail />
                <section>
                  <span>Email Address</span>
                  <strong>{selectedUser.email}</strong>
                </section>
              </div>

              <div>
                <ShieldCheck />
                <section>
                  <span>Role</span>
                  <strong>{selectedUser.role}</strong>
                </section>
              </div>

              <div>
                <Users />
                <section>
                  <span>User ID</span>
                  <strong>#{selectedUser.id}</strong>
                </section>
              </div>
            </div>

            <div className="modal-actions">
              <button className="cancel-btn" onClick={closeModal}>
                Close
              </button>
            </div>

          </div>
        </div>
      )}

      {deleteId !== null && (
        <div className="users-modal-overlay" onClick={() => setDeleteId(null)}>
          <div className="users-modal delete-modal" onClick={e => e.stopPropagation()}>
            <div className="delete-icon">
              <Trash2 />
            </div>
            <h2>Delete User?</h2>
            <p>Are you sure you want to delete this account? This action cannot be undone.</p>

            {actionError && <p style={{ color: '#ff6b6b' }}>{actionError}</p>}

            <div className="modal-actions">
              <button className="cancel-btn" onClick={() => setDeleteId(null)}>
                Cancel
              </button>
              <button
                className="confirm-delete-btn"
                onClick={handleDelete}
                disabled={saving}
              >
                {saving ? 'Deleting...' : 'Delete User'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default UsersPage
