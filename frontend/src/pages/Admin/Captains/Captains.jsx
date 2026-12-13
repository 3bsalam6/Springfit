import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Search,
  Plus,
  Users,
  UserCheck,
  UserX,
  Dumbbell,
  Pencil,
  Trash2,
  Eye,
  X,
  Mail,
  Phone,
  Award,
  Activity,
  ClipboardCheck,
  CalendarDays,
  Clock,
  MapPin
} from 'lucide-react'
import { captainsService } from '../../../services/captainsService'
import { classRequestsService } from '../../../services/classRequestsService'
import { useFetch } from '../../../hooks/useFetch'
import { getInitials } from '../../../utils/roles'
import { LoadingState, ErrorState } from '../../../components/StatusMessage'
import './Captains.css'

const emptyForm = {
  name: '',
  email: '',
  phone: '',
  specialization: 'Strength Training',
  experience: '',
  status: 'Active'
}

const specializations = [
  'Strength Training',
  'Yoga',
  'Zumba',
  'Cycling',
  'Pilates',
  'Cardio',
  'CrossFit'
]

const formatDate = (date) => {
  if (!date) return '-'

  return new Date(`${date}T00:00:00`).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

function CaptainsPage() {
  const {
    data: captains,
    loading,
    error,
    reload
  } = useFetch(captainsService.getAll)

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')

  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState(emptyForm)
  const [formError, setFormError] = useState('')


  const [selectedId, setSelectedId] = useState(null)
  const [deleteCaptainId, setDeleteCaptainId] = useState(null)

  const [saving, setSaving] = useState(false)
  const [actionError, setActionError] = useState('')

  
  const [requests, setRequests] = useState([])
  const [requestsLoading, setRequestsLoading] = useState(false)
  const [requestsError, setRequestsError] = useState('')

  
  const [attendanceCaptain, setAttendanceCaptain] = useState(null)
  const [attendance, setAttendance] = useState([])
  const [attendanceLoading, setAttendanceLoading] = useState(false)
  const [attendanceError, setAttendanceError] = useState('')

  const selectedCaptain = captains.find(c => c.id === selectedId) || null

  const stats = useMemo(() => ({
    total: captains.length,
    active: captains.filter(c => c.status === 'Active').length,
    inactive: captains.filter(c => c.status === 'Inactive').length,
    classes: captains.reduce((sum, c) => sum + (c.classes?.length || 0), 0)
  }), [captains])

  const filteredCaptains = captains.filter(captain => {
    const value = search.toLowerCase()

    const matchesSearch =
      captain.name?.toLowerCase().includes(value) ||
      captain.email?.toLowerCase().includes(value) ||
      captain.specialization?.toLowerCase().includes(value) ||
      (captain.classes || []).some(item =>
        item.name?.toLowerCase().includes(value)
      )

    const matchesFilter =
      filter === 'All' || captain.status === filter

    return matchesSearch && matchesFilter
  })

  const loadRequests = useCallback(async (captainId) => {
    setRequestsLoading(true)
    setRequestsError('')

    try {
      setRequests(await captainsService.getRequests(captainId))
    } catch (err) {
      setRequestsError(err.message)
    } finally {
      setRequestsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (selectedId !== null) loadRequests(selectedId)
  }, [selectedId, loadRequests])

  const openDetails = (captain) => {
    setRequests([])
    setActionError('')
    setSelectedId(captain.id)
  }

  const openAddModal = () => {
    setEditingId(null)
    setFormData(emptyForm)
    setFormError('')
    setShowModal(true)
  }

  const openEditModal = (captain) => {
    setEditingId(captain.id)
    setFormData({
      name: captain.name,
      email: captain.email,
      phone: captain.phone,
      specialization: captain.specialization,
      experience: captain.experience,
      status: captain.status
    })
    setFormError('')
    setShowModal(true)
    setSelectedId(null)
  }

  const closeModal = () => {
    setShowModal(false)
    setEditingId(null)
    setFormData(emptyForm)
    setFormError('')
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }


  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!/^\d{11}$/.test(formData.phone)) {
      setFormError('Phone number must contain 11 digits.')
      return
    }

    const payload = {
      ...formData,
      experience: Number(formData.experience)
    }

    setSaving(true)
    setFormError('')

    try {
      if (editingId !== null) {
        await captainsService.update(editingId, payload)
      } else {
        await captainsService.create(payload)
      }

      closeModal()
      await reload()
    } catch (err) {
      setFormError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (deleteCaptainId === null) return

    setSaving(true)
    setActionError('')

    try {
      await captainsService.remove(deleteCaptainId)
      setSelectedId(null)
      setDeleteCaptainId(null)
      await reload()
    } catch (err) {
      setActionError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const toggleStatus = async (captain) => {
    setActionError('')

    try {
      await captainsService.setStatus(
        captain.id,
        captain.status === 'Active' ? 'Inactive' : 'Active'
      )
      await reload()
    } catch (err) {
      setActionError(err.message)
    }
  }

  
  const handleRequestDecision = async (request, decision) => {
    if (request.status !== 'Pending') return

    setActionError('')

    try {
      await classRequestsService.decide(request.id, decision)
      await Promise.all([loadRequests(selectedId), reload()])
    } catch (err) {
      setActionError(err.message)
    }
  }

  const openAttendance = async (captain) => {
    setAttendanceCaptain(captain)
    setAttendance([])
    setAttendanceError('')
    setAttendanceLoading(true)
    setSelectedId(null)

    try {
      setAttendance(await captainsService.getAttendance(captain.id))
    } catch (err) {
      setAttendanceError(err.message)
    } finally {
      setAttendanceLoading(false)
    }
  }

  const pendingRequestsCount = requests.filter(
    request => request.status === 'Pending'
  ).length

  const renderTableBody = () => {
    if (loading) {
      return (
        <tr>
          <td colSpan="5"><LoadingState text="Loading captains..." /></td>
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

    if (filteredCaptains.length === 0) {
      return (
        <tr>
          <td colSpan="5" className="trainers-empty">
            No captains found.
          </td>
        </tr>
      )
    }

    return filteredCaptains.map(captain => (
      <tr key={captain.id}>
        <td>
          <div className="trainer-person">
            <div className="trainer-avatar">
              {getInitials(captain.name)}
            </div>
            <div>
              <strong>{captain.name}</strong>
              <span>{captain.email}</span>
            </div>
          </div>
        </td>

        <td>
          <span className="specialization-tag">
            {captain.specialization}
          </span>
        </td>

        <td>{captain.experience} Years</td>

        <td>
          <span className={`trainer-status ${captain.status?.toLowerCase()}`}>
            {captain.status}
          </span>
        </td>

        <td>
          <div className="trainer-actions">
            <button
              title="View Details"
              onClick={() => openDetails(captain)}
            >
              <Eye size={17} />
            </button>

            <button
              title="Edit"
              onClick={() => openEditModal(captain)}
            >
              <Pencil size={17} />
            </button>

            <button
              title="Delete"
              className="delete-action"
              onClick={() => {
                setActionError('')
                setDeleteCaptainId(captain.id)
              }}
            >
              <Trash2 size={17} />
            </button>
          </div>
        </td>
      </tr>
    ))
  }

  const renderRequests = () => {
    if (requestsLoading) return <LoadingState text="Loading requests..." />

    if (requestsError) {
      return (
        <ErrorState
          message={requestsError}
          onRetry={() => loadRequests(selectedId)}
        />
      )
    }

    if (requests.length === 0) {
      return (
        <div className="captain-no-requests">
          No class requests submitted yet.
        </div>
      )
    }

    return (
      <div className="captain-requests-list">
        {requests.map(request => (
          <div className="captain-request-card" key={request.id}>

            <div className="captain-request-info">
              <div className="captain-request-icon">
                <Dumbbell size={18} />
              </div>

              <div>
                <strong>{request.className}</strong>
                <span>{request.category}</span>

                <div className="captain-request-meta">
                  <span>
                    <CalendarDays size={13} />
                    {request.day}
                  </span>

                  <span>
                    <Clock size={13} />
                    {request.time}
                  </span>
                </div>

                <small>
                  <MapPin size={12} />
                  {request.location}
                </small>
              </div>
            </div>

            <div className="captain-request-actions">

              <span className={`captain-request-status ${request.status?.toLowerCase()}`}>
                {request.status}
              </span>

              {request.status === 'Pending' && (
                <div className="captain-request-buttons">
                  <button
                    className="captain-accept-btn"
                    onClick={() => handleRequestDecision(request, 'Approved')}
                  >
                    Accept
                  </button>

                  <button
                    className="captain-reject-btn"
                    onClick={() => handleRequestDecision(request, 'Rejected')}
                  >
                    Reject
                  </button>
                </div>
              )}

            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="trainers-page">

      
      <div className="trainers-heading">
        <div>
          <span className="trainers-eyebrow">TEAM MANAGEMENT</span>
          <h1>Captains Management</h1>
          <p>
            Manage your fitness team and view their assigned classes and schedules.
          </p>
        </div>

        <button className="add-trainer-btn" onClick={openAddModal}>
          <Plus size={18} />
          Add Captain
        </button>
      </div>

      
      <div className="trainer-stats">

        <div className="trainer-stat-card">
          <div className="trainer-stat-icon orange">
            <Users size={21} />
          </div>
          <div>
            <span>Total Captains</span>
            <h2>{stats.total}</h2>
            <small>Registered team members</small>
          </div>
        </div>

        <div className="trainer-stat-card">
          <div className="trainer-stat-icon green">
            <UserCheck size={21} />
          </div>
          <div>
            <span>Active Captains</span>
            <h2>{stats.active}</h2>
            <small>Currently available</small>
          </div>
        </div>

        <div className="trainer-stat-card">
          <div className="trainer-stat-icon red">
            <UserX size={21} />
          </div>
          <div>
            <span>Inactive Captains</span>
            <h2>{stats.inactive}</h2>
            <small>Currently inactive</small>
          </div>
        </div>

        <div className="trainer-stat-card">
          <div className="trainer-stat-icon blue">
            <Dumbbell size={21} />
          </div>
          <div>
            <span>Assigned Classes</span>
            <h2>{stats.classes}</h2>
            <small>Total class assignments</small>
          </div>
        </div>

      </div>

     
      <div className="trainers-table-card">

        <div className="trainers-table-header">
          <div>
            <h2>Fitness Team</h2>
            <p>View and manage all registered captains.</p>
          </div>

          <div className="trainers-controls">
            <div className="trainer-search">
              <Search size={17} />
              <input
                type="text"
                placeholder="Search captains..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            <select
              value={filter}
              onChange={e => setFilter(e.target.value)}
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="trainers-table-wrapper">
          <table className="trainers-table">
            <thead>
              <tr>
                <th>CAPTAIN</th>
                <th>SPECIALIZATION</th>
                <th>EXPERIENCE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>{renderTableBody()}</tbody>
          </table>
        </div>

        <div className="trainers-table-footer">
          <span>
            Showing <strong>{filteredCaptains.length}</strong> of{' '}
            <strong>{captains.length}</strong> captains
          </span>
        </div>

      </div>

      
      {showModal && (
        <div className="trainer-modal-overlay" onClick={closeModal}>
          <div
            className="trainer-modal"
            onClick={e => e.stopPropagation()}
          >

            <div className="trainer-modal-header">
              <div>
                <h2>{editingId !== null ? 'Edit Captain' : 'Add New Captain'}</h2>
                <p>Enter captain account information.</p>
              </div>

              <button onClick={closeModal}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="trainer-form-grid">

                <div className="trainer-form-field">
                  <label htmlFor="captain-name">Full Name</label>
                  <input
                    id="captain-name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter full name"
                    required
                  />
                </div>

                <div className="trainer-form-field">
                  <label htmlFor="captain-email">Email Address</label>
                  <input
                    id="captain-email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="captain@email.com"
                    required
                  />
                </div>

                <div className="trainer-form-field">
                  <label htmlFor="captain-phone">Phone Number</label>
                  <input
                    id="captain-phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="01xxxxxxxxx"
                    maxLength="11"
                    required
                  />
                </div>

                <div className="trainer-form-field">
                  <label htmlFor="captain-specialization">Specialization</label>
                  <select
                    id="captain-specialization"
                    name="specialization"
                    value={formData.specialization}
                    onChange={handleChange}
                  >
                    {specializations.map(item => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="trainer-form-field">
                  <label htmlFor="captain-experience">Experience (Years)</label>
                  <input
                    id="captain-experience"
                    type="number"
                    name="experience"
                    min="0"
                    value={formData.experience}
                    onChange={handleChange}
                    placeholder="Years of experience"
                    required
                  />
                </div>

                <div className="trainer-form-field">
                  <label htmlFor="captain-status">Account Status</label>
                  <select
                    id="captain-status"
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>

              </div>

              {formError && (
                <p style={{ color: '#ff6b6b', margin: '12px 0 0' }}>
                  {formError}
                </p>
              )}

              <div className="trainer-modal-actions">
                <button
                  type="button"
                  className="trainer-cancel-btn"
                  onClick={closeModal}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="trainer-submit-btn"
                  disabled={saving}
                >
                  {saving
                    ? 'Saving...'
                    : editingId !== null ? 'Save Changes' : 'Add Captain'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      
      {selectedCaptain && (
        <div
          className="trainer-modal-overlay"
          onClick={() => setSelectedId(null)}
        >
          <div
            className="trainer-details-modal"
            onClick={e => e.stopPropagation()}
          >

            <div className="trainer-details-top">
              <button
                className="details-close"
                onClick={() => setSelectedId(null)}
              >
                <X size={20} />
              </button>

              <div className="trainer-details-avatar">
                {getInitials(selectedCaptain.name)}
              </div>

              <h2>{selectedCaptain.name}</h2>
              <span>{selectedCaptain.specialization}</span>

              <span className={`trainer-status ${selectedCaptain.status?.toLowerCase()}`}>
                {selectedCaptain.status}
              </span>
            </div>

            
            <div className="trainer-details-info">
              <div>
                <Mail size={18} />
                <span>{selectedCaptain.email}</span>
              </div>

              <div>
                <Phone size={18} />
                <span>{selectedCaptain.phone}</span>
              </div>

              <div>
                <Award size={18} />
                <span>{selectedCaptain.experience} years of experience</span>
              </div>

              <div>
                <Activity size={18} />
                <span>{selectedCaptain.classes?.length || 0} assigned classes</span>
              </div>

              <div>
                <ClipboardCheck size={18} />
                <span>{selectedCaptain.completedClasses || 0} completed classes</span>
              </div>
            </div>

           
            <div className="trainer-details-classes">
              <div className="details-classes-heading">
                <h3>Assigned Classes & Schedules</h3>
                <span>{selectedCaptain.classes?.length || 0} Classes</span>
              </div>

              {selectedCaptain.classes?.length > 0 ? (
                <div className="details-class-list">
                  {selectedCaptain.classes.map((item, index) => (
                    <div
                      className="details-class-card"
                      key={`${item.name}-${index}`}
                    >
                      <div className="details-class-name">
                        <Dumbbell size={16} />
                        <strong>{item.name}</strong>
                      </div>

                      <div className="details-class-schedules">
                        {(item.schedules || []).map((schedule, scheduleIndex) => (
                          <div
                            className="details-schedule-item"
                            key={scheduleIndex}
                          >
                            <CalendarDays size={14} />
                            <span>{schedule.day}</span>

                            <div>
                              <Clock size={13} />
                              <span>{schedule.time}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p>No assigned classes yet.</p>
              )}
            </div>

            
            <div className="captain-requests-section">

              <div className="captain-requests-heading">
                <div>
                  <h3>Class Requests</h3>
                  <p>Review classes requested by this captain.</p>
                </div>

                <span>{pendingRequestsCount} Pending</span>
              </div>

              {renderRequests()}

            </div>

            {actionError && (
              <p style={{ color: '#ff6b6b', padding: '0 24px' }}>
                {actionError}
              </p>
            )}

            
            <div className="trainer-modal-actions captain-details-actions">

              <button
                className="trainer-cancel-btn"
                onClick={() => toggleStatus(selectedCaptain)}
              >
                {selectedCaptain.status === 'Active' ? 'Deactivate' : 'Activate'}
              </button>

              <button
                className="captain-history-btn"
                onClick={() => openAttendance(selectedCaptain)}
              >
                <ClipboardCheck size={16} />
                Attendance History
              </button>

              <button
                className="trainer-submit-btn"
                onClick={() => openEditModal(selectedCaptain)}
              >
                <Pencil size={16} />
                Edit Captain
              </button>

            </div>

          </div>
        </div>
      )}

      
      {attendanceCaptain && (
        <div
          className="trainer-modal-overlay"
          onClick={() => setAttendanceCaptain(null)}
        >
          <div
            className="captain-history-modal"
            onClick={e => e.stopPropagation()}
          >

            <div className="trainer-modal-header">
              <div>
                <h2>Attendance History</h2>
                <p>{attendanceCaptain.name} - Recorded sessions</p>
              </div>

              <button onClick={() => setAttendanceCaptain(null)}>
                <X size={20} />
              </button>
            </div>

            <div className="captain-history-summary">
              <div>
                <span>Total Sessions</span>
                <strong>{attendance.length}</strong>
              </div>
            </div>

            <div className="captain-history-table-wrapper">
              {attendanceLoading ? (
                <LoadingState text="Loading attendance..." />
              ) : attendanceError ? (
                <ErrorState
                  message={attendanceError}
                  onRetry={() => openAttendance(attendanceCaptain)}
                />
              ) : (
                <table className="captain-history-table">
                  <thead>
                    <tr>
                      <th>CLASS</th>
                      <th>DATE</th>
                      <th>STATUS</th>
                    </tr>
                  </thead>

                  <tbody>
                    {attendance.length > 0 ? (
                      attendance.map(record => (
                        <tr key={record.id}>
                          <td>{record.className}</td>
                          <td>{formatDate(record.date)}</td>
                          <td>
                            <span className={`captain-attendance-status ${record.status?.toLowerCase()}`}>
                              {record.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="3" className="trainers-empty">
                          No attendance records available.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>

            <div className="trainer-modal-actions">
              <button
                className="trainer-cancel-btn"
                onClick={() => setAttendanceCaptain(null)}
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

      
      {deleteCaptainId !== null && (
        <div
          className="trainer-modal-overlay"
          onClick={() => setDeleteCaptainId(null)}
        >
          <div
            className="captain-delete-modal"
            onClick={e => e.stopPropagation()}
          >

            <div className="captain-delete-icon">
              <Trash2 size={25} />
            </div>

            <h2>Delete Captain?</h2>

            <p>
              Are you sure you want to delete this captain?
              This action cannot be undone.
            </p>

            {actionError && <p style={{ color: '#ff6b6b' }}>{actionError}</p>}

            <div className="captain-delete-actions">
              <button
                className="captain-delete-cancel"
                onClick={() => setDeleteCaptainId(null)}
              >
                Cancel
              </button>

              <button
                className="captain-delete-confirm"
                onClick={handleDelete}
                disabled={saving}
              >
                {saving ? 'Deleting...' : 'Delete Captain'}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  )
}

export default CaptainsPage