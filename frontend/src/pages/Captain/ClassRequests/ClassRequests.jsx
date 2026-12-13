import { useMemo, useState } from 'react'
import {
  Plus,
  Search,
  ClipboardList,
  Clock3,
  CheckCircle2,
  XCircle,
  CalendarDays,
  Clock,
  MapPin,
  Dumbbell,
  X,
  Trash2
} from 'lucide-react'
import { classRequestsService } from '../../../services/classRequestsService'
import { useFetch } from '../../../hooks/useFetch'
import { LoadingState, ErrorState } from '../../../components/StatusMessage'
import './ClassRequests.css'

const emptyForm = {
  className: '',
  category: 'Strength',
  day: '',
  startTime: '',
  endTime: '',
  location: 'Main Gym',
  note: ''
}


const formatTime = (value) => {
  if (!value || !value.includes(':')) return value || ''

  const [hours, minutes] = value.split(':')
  const hour = Number(hours)

  return `${String(hour % 12 || 12).padStart(2, '0')}:${minutes} ${hour >= 12 ? 'PM' : 'AM'}`
}


const getTimeRange = (request) =>
  request.time || `${formatTime(request.startTime)} - ${formatTime(request.endTime)}`

const formatSubmitted = (value) => {
  const date = new Date(value)
  if (!value || Number.isNaN(date.getTime())) return value || '-'

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric'
  })
}

function ClassRequests() {
  const {
    data: requests,
    loading,
    error,
    reload
  } = useFetch(classRequestsService.getMine)

  const [searchTerm, setSearchTerm] = useState('')
  const [activeFilter, setActiveFilter] = useState('All')
  const [showModal, setShowModal] = useState(false)
  const [selectedRequest, setSelectedRequest] = useState(null)
  const [requestToDelete, setRequestToDelete] = useState(null)
  const [formData, setFormData] = useState(emptyForm)

  const [saving, setSaving] = useState(false)
  const [actionError, setActionError] = useState('')

  const pendingCount = requests.filter((r) => r.status === 'Pending').length
  const approvedCount = requests.filter((r) => r.status === 'Approved').length
  const rejectedCount = requests.filter((r) => r.status === 'Rejected').length

  const filteredRequests = useMemo(() => {
    return requests.filter((request) => {
      const matchesSearch = request.className
        ?.toLowerCase()
        .includes(searchTerm.toLowerCase())

      const matchesFilter =
        activeFilter === 'All' || request.status === activeFilter

      return matchesSearch && matchesFilter
    })
  }, [requests, searchTerm, activeFilter])

  const updateField = (field, value) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value
    }))
  }

  const openModal = () => {
    setFormData(emptyForm)
    setActionError('')
    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
    setActionError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (formData.endTime <= formData.startTime) {
      setActionError('End time must be after start time.')
      return
    }

    setSaving(true)
    setActionError('')

    try {
      await classRequestsService.create(formData)

      setFormData(emptyForm)
      setShowModal(false)
      setActiveFilter('All')
      setSearchTerm('')
      await reload()
    } catch (err) {
      setActionError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteRequest = async () => {
    if (requestToDelete === null) return

    setSaving(true)
    setActionError('')

    try {
      await classRequestsService.remove(requestToDelete)
      setSelectedRequest(null)
      setRequestToDelete(null)
      await reload()
    } catch (err) {
      setActionError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const getStatusIcon = (status) => {
    if (status === 'Pending') return <Clock3 size={15} />
    if (status === 'Approved') return <CheckCircle2 size={15} />
    return <XCircle size={15} />
  }

  const renderTableBody = () => {
    if (loading) {
      return (
        <tr>
          <td colSpan="6"><LoadingState text="Loading requests..." /></td>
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

    return filteredRequests.map((request) => (
      <tr key={request.id}>

        <td>
          <div className="request-class-cell">
            <div className="request-class-icon">
              <Dumbbell size={17} />
            </div>
            <div>
              <strong>{request.className}</strong>
              <span>{request.category}</span>
            </div>
          </div>
        </td>

        <td>
          <div className="request-schedule-cell">
            <strong>{request.day}</strong>
            <span>{getTimeRange(request)}</span>
          </div>
        </td>

        <td className="request-location">
          <MapPin size={14} />
          {request.location}
        </td>

        <td className="request-submitted">
          {formatSubmitted(request.submitted)}
        </td>

        <td>
          <span className={`request-status ${request.status?.toLowerCase()}`}>
            {getStatusIcon(request.status)}
            {request.status}
          </span>
        </td>

        <td>
          <div className="request-actions">

            <button
              className="request-view-btn"
              onClick={() => setSelectedRequest(request)}
            >
              View
            </button>

            {request.status !== 'Approved' && (
              <button
                className="request-delete-btn"
                onClick={() => {
                  setActionError('')
                  setRequestToDelete(request.id)
                }}
                title="Delete request"
                aria-label={`Delete ${request.className} request`}
              >
                <Trash2 size={16} />
              </button>
            )}

          </div>
        </td>

      </tr>
    ))
  }

  return (
    <div className="class-requests-page">

      {/* Page Heading */}
      <div className="requests-heading">
        <div>
          <span className="requests-eyebrow">CLASS MANAGEMENT</span>
          <h1>Class Requests</h1>
          <p>Request new class sessions and track their approval status.</p>
        </div>

        <button className="new-request-btn" onClick={openModal}>
          <Plus size={18} />
          New Request
        </button>
      </div>

     
      <div className="request-stats">

        <div className="request-stat-card">
          <div className="request-stat-icon orange">
            <ClipboardList size={21} />
          </div>
          <div>
            <span>Total Requests</span>
            <h2>{requests.length}</h2>
            <p>All submitted requests</p>
          </div>
        </div>

        <div className="request-stat-card">
          <div className="request-stat-icon yellow">
            <Clock3 size={21} />
          </div>
          <div>
            <span>Pending</span>
            <h2>{pendingCount}</h2>
            <p>Waiting for review</p>
          </div>
        </div>

        <div className="request-stat-card">
          <div className="request-stat-icon green">
            <CheckCircle2 size={21} />
          </div>
          <div>
            <span>Approved</span>
            <h2>{approvedCount}</h2>
            <p>Accepted by admin</p>
          </div>
        </div>

        <div className="request-stat-card">
          <div className="request-stat-icon red">
            <XCircle size={21} />
          </div>
          <div>
            <span>Rejected</span>
            <h2>{rejectedCount}</h2>
            <p>Declined requests</p>
          </div>
        </div>

      </div>

      
      <div className="requests-list-section">

        <div className="requests-list-heading">
          <div>
            <h2>My Requests</h2>
            <p>Keep track of your submitted class requests.</p>
          </div>

          <span className="requests-count">
            {filteredRequests.length} requests
          </span>
        </div>

      
        <div className="requests-toolbar">

          <div className="requests-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search by class name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            className="requests-filter"
            value={activeFilter}
            onChange={(e) => setActiveFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
          </select>

        </div>

       
        <div className="requests-table-wrapper">

          <table className="requests-table">
            <thead>
              <tr>
                <th>CLASS</th>
                <th>SCHEDULE</th>
                <th>LOCATION</th>
                <th>SUBMITTED</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>{renderTableBody()}</tbody>
          </table>

          {!loading && !error && filteredRequests.length === 0 && (
            <div className="requests-empty">
              <ClipboardList size={35} />
              <h3>No requests found</h3>
              <p>Try another search or filter.</p>
            </div>
          )}

        </div>
      </div>

      
      {showModal && (
        <div className="request-modal-overlay" onClick={closeModal}>
          <div
            className="request-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="request-modal-heading">
              <div>
                <span>NEW REQUEST</span>
                <h2>Request a Class</h2>
                <p>Fill in the details of the session you want to offer.</p>
              </div>

              <button
                type="button"
                className="request-modal-close"
                onClick={closeModal}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <div className="request-form-grid">

                <div className="request-form-group full">
                  <label htmlFor="req-name">Class Name</label>
                  <input
                    id="req-name"
                    type="text"
                    placeholder="e.g. Strength Training"
                    value={formData.className}
                    onChange={(e) => updateField('className', e.target.value)}
                    required
                  />
                </div>

                <div className="request-form-group">
                  <label htmlFor="req-category">Category</label>
                  <select
                    id="req-category"
                    value={formData.category}
                    onChange={(e) => updateField('category', e.target.value)}
                  >
                    <option>Strength</option>
                    <option>Cardio</option>
                    <option>Fitness</option>
                    <option>Dance</option>
                    <option>Yoga</option>
                    <option>Flexibility</option>
                  </select>
                </div>

                <div className="request-form-group">
                  <label htmlFor="req-day">Preferred Day</label>
                  <select
                    id="req-day"
                    value={formData.day}
                    onChange={(e) => updateField('day', e.target.value)}
                    required
                  >
                    <option value="">Select a day</option>
                    <option>Sunday</option>
                    <option>Monday</option>
                    <option>Tuesday</option>
                    <option>Wednesday</option>
                    <option>Thursday</option>
                    <option>Friday</option>
                    <option>Saturday</option>
                  </select>
                </div>

                <div className="request-form-group">
                  <label htmlFor="req-start">Start Time</label>
                  <input
                    id="req-start"
                    type="time"
                    value={formData.startTime}
                    onChange={(e) => updateField('startTime', e.target.value)}
                    required
                  />
                </div>

                <div className="request-form-group">
                  <label htmlFor="req-end">End Time</label>
                  <input
                    id="req-end"
                    type="time"
                    value={formData.endTime}
                    onChange={(e) => updateField('endTime', e.target.value)}
                    required
                  />
                </div>

                <div className="request-form-group">
                  <label htmlFor="req-location">Location</label>
                  <select
                    id="req-location"
                    value={formData.location}
                    onChange={(e) => updateField('location', e.target.value)}
                  >
                    <option>Main Gym</option>
                    <option>Studio A</option>
                    <option>Studio B</option>
                    <option>Outdoor Area</option>
                  </select>
                </div>

                <div className="request-form-group full">
                  <label htmlFor="req-note">Additional Notes</label>
                  <textarea
                    id="req-note"
                    rows="3"
                    placeholder="Add any details for the admin..."
                    value={formData.note}
                    onChange={(e) => updateField('note', e.target.value)}
                  />
                </div>

              </div>

              <div className="request-form-notice">
                <Clock3 size={16} />
                Your request will be sent to the admin for review.
              </div>

              {actionError && (
                <p style={{ color: '#ff6b6b', margin: '12px 0 0' }}>
                  {actionError}
                </p>
              )}

              <div className="request-form-actions">

                <button
                  type="button"
                  className="request-cancel-btn"
                  onClick={closeModal}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="request-submit-btn"
                  disabled={saving}
                >
                  <Plus size={17} />
                  {saving ? 'Submitting...' : 'Submit Request'}
                </button>

              </div>
            </form>
          </div>
        </div>
      )}

     
      {selectedRequest && (
        <div
          className="request-modal-overlay"
          onClick={() => setSelectedRequest(null)}
        >
          <div
            className="request-details-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="request-modal-heading">
              <div>
                <span>REQUEST DETAILS</span>
                <h2>{selectedRequest.className}</h2>
              </div>

              <button
                className="request-modal-close"
                onClick={() => setSelectedRequest(null)}
              >
                <X size={20} />
              </button>
            </div>

            <span className={`request-status ${selectedRequest.status?.toLowerCase()}`}>
              {getStatusIcon(selectedRequest.status)}
              {selectedRequest.status}
            </span>

            <div className="request-detail-list">

              <div>
                <CalendarDays size={18} />
                <span>Preferred day</span>
                <strong>{selectedRequest.day}</strong>
              </div>

              <div>
                <Clock size={18} />
                <span>Preferred time</span>
                <strong>{getTimeRange(selectedRequest)}</strong>
              </div>

              <div>
                <MapPin size={18} />
                <span>Location</span>
                <strong>{selectedRequest.location}</strong>
              </div>

            </div>

            <div className="request-note-box">
              <span>YOUR NOTES</span>
              <p>{selectedRequest.note || 'No additional notes.'}</p>
            </div>

            {selectedRequest.status === 'Approved' && (
              <div className="request-note-box">
                <span>APPROVED</span>
                <p>This request was approved, so it can no longer be deleted.</p>
              </div>
            )}

            {selectedRequest.response && (
              <div className="request-response-box">
                <span>ADMIN RESPONSE</span>
                <p>{selectedRequest.response}</p>
              </div>
            )}

            <div className="request-form-actions">

              <button
                className="request-cancel-btn"
                onClick={() => setSelectedRequest(null)}
              >
                Close
              </button>

              {selectedRequest.status !== 'Approved' && (
                <button
                  className="request-delete-btn details-delete-btn"
                  onClick={() => {
                    setActionError('')
                    setRequestToDelete(selectedRequest.id)
                  }}
                >
                  <Trash2 size={16} />
                  Delete Request
                </button>
              )}

            </div>

          </div>
        </div>
      )}

     
      {requestToDelete !== null && (
        <div
          className="request-modal-overlay"
          onClick={() => setRequestToDelete(null)}
        >
          <div
            className="delete-request-modal"
            onClick={(e) => e.stopPropagation()}
          >

            <div className="delete-request-icon">
              <Trash2 size={25} />
            </div>

            <button
              className="delete-request-close"
              onClick={() => setRequestToDelete(null)}
            >
              <X size={19} />
            </button>

            <h2>Delete Request?</h2>

            <p>
              Are you sure you want to delete this class request?
              This action cannot be undone.
            </p>

            {actionError && <p style={{ color: '#ff6b6b' }}>{actionError}</p>}

            <div className="delete-request-actions">

              <button
                className="delete-cancel-btn"
                onClick={() => setRequestToDelete(null)}
              >
                Cancel
              </button>

              <button
                className="delete-confirm-btn"
                onClick={handleDeleteRequest}
                disabled={saving}
              >
                <Trash2 size={16} />
                {saving ? 'Deleting...' : 'Delete Request'}
              </button>

            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default ClassRequests