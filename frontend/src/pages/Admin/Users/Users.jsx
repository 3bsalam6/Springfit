import { useState } from 'react'
import {
  Search, Plus, Eye, Pencil, Trash2, X,
  Users, UserCheck, UserX, CreditCard, Mail,
  Phone, CalendarDays
} from 'lucide-react'
import { usersService } from '../../../services/usersService'
import { useFetch } from '../../../hooks/useFetch'
import { LoadingState, ErrorState } from '../../../components/StatusMessage'
import './Users.css'

const emptyForm = {
  name: '',
  email: '',
  phone: '',
  plan: 'Basic',
  status: 'Active'
}

function UsersPage() {
  const {
    data: members,
    loading,
    error,
    reload
  } = useFetch(usersService.getAll)

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')

  const [modalType, setModalType] = useState(null)
  const [selectedMember, setSelectedMember] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [deleteId, setDeleteId] = useState(null)

  const [saving, setSaving] = useState(false)
  const [actionError, setActionError] = useState('')

  const activeMembers = members.filter(m => m.status === 'Active').length
  const inactiveMembers = members.length - activeMembers

  const filteredMembers = members.filter(member => {
    const matchesSearch =
      member.name?.toLowerCase().includes(search.toLowerCase()) ||
      member.email?.toLowerCase().includes(search.toLowerCase())

    const matchesFilter =
      filter === 'All' || member.status === filter

    return matchesSearch && matchesFilter
  })

  const closeModal = () => {
    setModalType(null)
    setActionError('')
  }

  const openAddModal = () => {
    setSelectedMember(null)
    setFormData(emptyForm)
    setErrors({})
    setActionError('')
    setModalType('add')
  }

  const openEditModal = (member) => {
    setSelectedMember(member)
    setFormData({
      name: member.name,
      email: member.email,
      phone: member.phone,
      plan: member.plan,
      status: member.status
    })
    setErrors({})
    setActionError('')
    setModalType('edit')
  }

  const openViewModal = (member) => {
    setSelectedMember(member)
    setModalType('view')
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    setErrors(prev => ({ ...prev, [name]: '' }))
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required'
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Enter a valid email'
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone is required'
    } else if (!/^\d{11}$/.test(formData.phone)) {
      newErrors.phone = 'Phone must contain 11 digits'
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
      if (modalType === 'add') {
        await usersService.create(formData)
      } else {
        await usersService.update(selectedMember.id, formData)
      }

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
          <td colSpan="6"><LoadingState text="Loading members..." /></td>
        </tr>
      )
    }

    if (error) {
      return (
        <tr>
          <td colSpan="6"><ErrorState message={error} onRetry={reload} /></td>
        </tr>
      )
    }

    if (filteredMembers.length === 0) {
      return (
        <tr>
          <td colSpan="6" className="no-members">
            No members found
          </td>
        </tr>
      )
    }

    return filteredMembers.map(member => (
      <tr key={member.id}>
        <td>
          <div className="member-info">
            <div className="member-avatar">
              {member.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <strong>{member.name}</strong>
              <span>{member.email}</span>
            </div>
          </div>
        </td>

        <td>{member.phone}</td>
        <td>
          <span className={`plan-badge ${member.plan?.toLowerCase()}`}>
            {member.plan}
          </span>
        </td>
        <td>{member.joinDate}</td>
        <td>
          <span className={`status-badge ${member.status?.toLowerCase()}`}>
            {member.status}
          </span>
        </td>

        <td>
          <div className="user-actions">
            <button
              title="View"
              className="view-action"
              onClick={() => openViewModal(member)}
            >
              <Eye size={17} />
            </button>

            <button
              title="Edit"
              className="edit-action"
              onClick={() => openEditModal(member)}
            >
              <Pencil size={17} />
            </button>

            <button
              title="Delete"
              className="delete-action"
              onClick={() => {
                setActionError('')
                setDeleteId(member.id)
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
          <p>Manage and monitor all gym members</p>
        </div>

        <button className="add-user-btn" onClick={openAddModal}>
          <Plus size={18} />
          Add New Member
        </button>
      </div>

      

      <div className="users-stats">

        <div className="user-stat-card">
          <div className="stat-icon orange"><Users /></div>
          <div>
            <p>Total Members</p>
            <h2>{members.length}</h2>
          </div>
        </div>

        <div className="user-stat-card">
          <div className="stat-icon green"><UserCheck /></div>
          <div>
            <p>Active Members</p>
            <h2>{activeMembers}</h2>
          </div>
        </div>

        <div className="user-stat-card">
          <div className="stat-icon red"><UserX /></div>
          <div>
            <p>Inactive Members</p>
            <h2>{inactiveMembers}</h2>
          </div>
        </div>

        <div className="user-stat-card">
          <div className="stat-icon blue"><CreditCard /></div>
          <div>
            <p>Premium Members</p>
            <h2>{members.filter(m => m.plan === 'Premium').length}</h2>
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
          value={filter}
          onChange={e => setFilter(e.target.value)}
        >
          <option value="All">All Members</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>

      </div>

    

      <div className="users-table-container">
        <table className="users-table">
          <thead>
            <tr>
              <th>Member</th>
              <th>Phone</th>
              <th>Plan</th>
              <th>Join Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>{renderTableBody()}</tbody>
        </table>
      </div>

      

      {(modalType === 'add' || modalType === 'edit') && (
        <div className="users-modal-overlay" onClick={closeModal}>
          <div className="users-modal" onClick={e => e.stopPropagation()}>

            <div className="modal-header">
              <div>
                <h2>{modalType === 'add' ? 'Add New Member' : 'Edit Member'}</h2>
                <p>
                  {modalType === 'add'
                    ? 'Enter the member information below'
                    : 'Update member information'}
                </p>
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
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Enter full name"
                />
                {errors.name && <small>{errors.name}</small>}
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
                <label htmlFor="member-phone">Phone Number</label>
                <input
                  id="member-phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="01xxxxxxxxx"
                />
                {errors.phone && <small>{errors.phone}</small>}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="member-plan">Membership Plan</label>
                  <select
                    id="member-plan"
                    name="plan"
                    value={formData.plan}
                    onChange={handleInputChange}
                  >
                    <option value="Basic">Basic</option>
                    <option value="Standard">Standard</option>
                    <option value="Premium">Premium</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="member-status">Status</label>
                  <select
                    id="member-status"
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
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
                  {saving
                    ? 'Saving...'
                    : modalType === 'add' ? 'Add Member' : 'Save Changes'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    

      {modalType === 'view' && selectedMember && (
        <div className="users-modal-overlay" onClick={closeModal}>
          <div className="users-modal view-modal" onClick={e => e.stopPropagation()}>

            <div className="modal-header">
              <div>
                <h2>Member Details</h2>
                <p>View member information</p>
              </div>
              <button className="modal-close" onClick={closeModal}>
                <X />
              </button>
            </div>

            <div className="view-member-profile">
              <div className="view-member-avatar">
                {selectedMember.name?.charAt(0).toUpperCase()}
              </div>
              <h3>{selectedMember.name}</h3>
              <span className={`status-badge ${selectedMember.status?.toLowerCase()}`}>
                {selectedMember.status}
              </span>
            </div>

            <div className="member-details-list">
              <div>
                <Mail />
                <section>
                  <span>Email Address</span>
                  <strong>{selectedMember.email}</strong>
                </section>
              </div>

              <div>
                <Phone />
                <section>
                  <span>Phone Number</span>
                  <strong>{selectedMember.phone}</strong>
                </section>
              </div>

              <div>
                <CreditCard />
                <section>
                  <span>Membership Plan</span>
                  <strong>{selectedMember.plan}</strong>
                </section>
              </div>

              <div>
                <CalendarDays />
                <section>
                  <span>Join Date</span>
                  <strong>{selectedMember.joinDate}</strong>
                </section>
              </div>
            </div>

            <div className="modal-actions">
              <button className="cancel-btn" onClick={closeModal}>
                Close
              </button>
              <button
                className="save-btn"
                onClick={() => openEditModal(selectedMember)}
              >
                <Pencil size={16} />
                Edit Member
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
            <h2>Delete Member?</h2>
            <p>Are you sure you want to delete this member? This action cannot be undone.</p>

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
                {saving ? 'Deleting...' : 'Delete Member'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default UsersPage
