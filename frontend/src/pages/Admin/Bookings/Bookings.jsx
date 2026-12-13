import { useMemo, useState } from 'react'
import {
  Search,
  Plus,
  Eye,
  Ban,
  X,
  CalendarDays,
  Clock,
  Users,
  CalendarCheck,
  Dumbbell
} from 'lucide-react'
import { bookingsService } from '../../../services/bookingsService'
import { classesService } from '../../../services/classesService'
import { usersService } from '../../../services/usersService'
import { useFetch } from '../../../hooks/useFetch'
import { LoadingState, ErrorState } from '../../../components/StatusMessage'
import './Bookings.css'

const emptyForm = {
  userId: '',
  classId: ''
}

const formatDateTime = (iso) => {
  if (!iso) return '-'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function BookingsPage() {
  const bookingsState = useFetch(bookingsService.getAll)
  const classesState = useFetch(classesService.getAll)
  const usersState = useFetch(usersService.getAll)

  const loading =
    bookingsState.loading || classesState.loading || usersState.loading
  const error =
    bookingsState.error || classesState.error || usersState.error

  const reloadAll = () => {
    bookingsState.reload()
    classesState.reload()
    usersState.reload()
  }

  const activeClasses = useMemo(
    () => classesState.data.filter(c => c.status === 'ACTIVE'),
    [classesState.data]
  )

  const members = useMemo(
    () => usersState.data.filter(u => u.active),
    [usersState.data]
  )

  const enrichedBookings = useMemo(() => {
    const userMap = new Map(usersState.data.map(u => [u.id, u]))
    const classMap = new Map(classesState.data.map(c => [c.id, c]))

    return bookingsState.data.map(b => {
      const user = userMap.get(b.userId)
      const cls = classMap.get(b.classId)
      return {
        ...b,
        memberName: user?.fullName || `User #${b.userId}`,
        memberEmail: user?.email || '',
        className: cls?.name || `Class #${b.classId}`,
        coachId: cls?.coachId
      }
    })
  }, [bookingsState.data, usersState.data, classesState.data])

  const [search, setSearch] = useState('')
  const [classFilter, setClassFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [showModal, setShowModal] = useState(false)
  const [showDetails, setShowDetails] = useState(false)
  const [selectedBooking, setSelectedBooking] = useState(null)
  const [cancelBookingTarget, setCancelBookingTarget] = useState(null)
  const [form, setForm] = useState(emptyForm)

  const [saving, setSaving] = useState(false)
  const [actionError, setActionError] = useState('')

  const total = enrichedBookings.length
  const uniqueClients = new Set(enrichedBookings.map(b => b.userId)).size
  const uniqueClasses = new Set(enrichedBookings.map(b => b.classId)).size

  const selectedClass = activeClasses.find(c => String(c.id) === form.classId)

  const filteredBookings = useMemo(() => {
    const value = search.toLowerCase()

    return enrichedBookings
      .filter(booking => {
        const matchesSearch =
          booking.memberName?.toLowerCase().includes(value) ||
          booking.className?.toLowerCase().includes(value)

        const matchesClass =
          classFilter === 'All' || booking.className === classFilter

        const matchesStatus =
          statusFilter === 'All' || booking.status === statusFilter

        return matchesSearch && matchesClass && matchesStatus
      })
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
  }, [enrichedBookings, search, classFilter, statusFilter])

  const openAddModal = () => {
    setForm(emptyForm)
    setActionError('')
    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
    setForm(emptyForm)
    setActionError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.userId || !form.classId) return

    setSaving(true)
    setActionError('')

    try {
      await bookingsService.create(Number(form.classId), Number(form.userId))
      closeModal()
      await reloadAll()
    } catch (err) {
      setActionError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleCancelBooking = async () => {
    if (!cancelBookingTarget) return

    setSaving(true)
    setActionError('')

    try {
      await bookingsService.cancel(cancelBookingTarget.id)
      if (selectedBooking?.id === cancelBookingTarget.id) {
        setSelectedBooking(null)
        setShowDetails(false)
      }
      setCancelBookingTarget(null)
      await reloadAll()
    } catch (err) {
      setActionError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const openDetails = (booking) => {
    setSelectedBooking(booking)
    setShowDetails(true)
  }

  const clearFilters = () => {
    setSearch('')
    setClassFilter('All')
    setStatusFilter('All')
  }

  const renderTableBody = () => {
    if (loading) {
      return (
        <tr>
          <td colSpan="6"><LoadingState text="Loading bookings..." /></td>
        </tr>
      )
    }

    if (error) {
      return (
        <tr>
          <td colSpan="6"><ErrorState message={error} onRetry={reloadAll} /></td>
        </tr>
      )
    }

    if (filteredBookings.length === 0) {
      return (
        <tr>
          <td colSpan="6" className="booking-empty">
            <CalendarDays size={30} />
            <strong>No bookings found</strong>
            <span>Try changing your search or filters.</span>
          </td>
        </tr>
      )
    }

    return filteredBookings.map(booking => (
      <tr key={booking.id}>
        <td>
          <div className="booking-member">
            <div className="booking-avatar">
              {booking.memberName?.charAt(0)}
            </div>
            <span>{booking.memberName}</span>
          </div>
        </td>

        <td>
          <div className="booking-class-name">
            <Dumbbell size={15} />
            {booking.className}
          </div>
        </td>

        <td>{formatDateTime(booking.classStartsAt)}</td>
        <td>{formatDateTime(booking.createdAt)}</td>
        <td>{booking.status}</td>

        <td>
          <div className="booking-actions">
            <button
              className="view-action"
              title="View Details"
              onClick={() => openDetails(booking)}
            >
              <Eye size={17} />
            </button>

            {booking.status === 'CONFIRMED' && (
              <button
                className="delete-action"
                title="Cancel Booking"
                onClick={() => {
                  setActionError('')
                  setCancelBookingTarget(booking)
                }}
              >
                <Ban size={17} />
              </button>
            )}
          </div>
        </td>
      </tr>
    ))
  }

  return (
    <div className="bookings-page">

      <div className="bookings-header">
        <div>
          <h1>Bookings Management</h1>
          <p>Register trainees into classes and manage reservation history.</p>
        </div>

        <button className="booking-add-btn" onClick={openAddModal}>
          <Plus size={18} />
          New Booking
        </button>
      </div>

      <div className="booking-stats">
        <div className="booking-stat-card">
          <div className="booking-stat-icon orange">
            <CalendarCheck size={21} />
          </div>
          <div>
            <p>Total Bookings</p>
            <h2>{total}</h2>
            <span>All recorded reservations</span>
          </div>
        </div>

        <div className="booking-stat-card">
          <div className="booking-stat-icon green">
            <Users size={21} />
          </div>
          <div>
            <p>Total Clients</p>
            <h2>{uniqueClients}</h2>
            <span>Clients with reservations</span>
          </div>
        </div>

        <div className="booking-stat-card">
          <div className="booking-stat-icon blue">
            <Dumbbell size={21} />
          </div>
          <div>
            <p>Booked Classes</p>
            <h2>{uniqueClasses}</h2>
            <span>Different class types</span>
          </div>
        </div>
      </div>

      <div className="bookings-table-container">

        <div className="bookings-table-header">
          <div>
            <h2>Booking History</h2>
            <p>All current and previous member reservations</p>
          </div>

          <div className="booking-search">
            <Search size={18} />
            <input
              type="text"
              placeholder="Search member or class..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="booking-filters">
          <span>Filter by:</span>

          <select
            value={classFilter}
            onChange={e => setClassFilter(e.target.value)}
          >
            <option value="All">All Classes</option>
            {[...new Set(enrichedBookings.map(b => b.className))].map(name => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>

          <button className="booking-clear-filters" onClick={clearFilters}>
            Clear Filters
          </button>
        </div>

        <div className="booking-results-count">
          Showing <strong>{filteredBookings.length}</strong> of{' '}
          <strong>{total}</strong> bookings
        </div>

        <div className="bookings-table-wrapper">
          <table className="bookings-table">
            <thead>
              <tr>
                <th>Client</th>
                <th>Class</th>
                <th>Class Starts</th>
                <th>Booked On</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>{renderTableBody()}</tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="booking-overlay" onClick={closeModal}>
          <div className="booking-modal" onClick={e => e.stopPropagation()}>

            <div className="booking-modal-header">
              <div>
                <h2>Register Member to Class</h2>
                <p>Requires an active membership on the selected account.</p>
              </div>

              <button onClick={closeModal}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="booking-form-grid">

                <div className="booking-form-group full-width">
                  <label htmlFor="booking-member">
                    <Users size={15} />
                    Select User
                  </label>

                  <select
                    id="booking-member"
                    value={form.userId}
                    onChange={e => setForm({ ...form, userId: e.target.value })}
                    required
                  >
                    <option value="">Choose a user</option>
                    {members.map(member => (
                      <option key={member.id} value={member.id}>
                        {member.fullName} ({member.email} · {member.role})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="booking-form-group full-width">
                  <label htmlFor="booking-class">
                    <Dumbbell size={15} />
                    Select Class
                  </label>

                  <select
                    id="booking-class"
                    value={form.classId}
                    onChange={e => setForm({ ...form, classId: e.target.value })}
                    required
                  >
                    <option value="">Choose an active class</option>
                    {activeClasses.map(cls => {
                      const isFull = cls.bookedCount >= cls.capacity
                      return (
                        <option key={cls.id} value={cls.id} disabled={isFull}>
                          {cls.name} · {formatDateTime(cls.startTime)} ({cls.bookedCount}/{cls.capacity})
                          {isFull ? ' (Full)' : ''}
                        </option>
                      )
                    })}
                  </select>
                </div>

              </div>

              {selectedClass && (
                <div className="booking-session-preview">
                  <div className="booking-preview-heading">
                    <CalendarCheck size={18} />
                    <strong>Class Information</strong>
                  </div>

                  <div className="booking-preview-grid">
                    <div>
                      <span>Class</span>
                      <strong>{selectedClass.name}</strong>
                    </div>
                    <div>
                      <span>Starts At</span>
                      <strong>{formatDateTime(selectedClass.startTime)}</strong>
                    </div>
                    <div>
                      <span>Spots</span>
                      <strong>{selectedClass.bookedCount}/{selectedClass.capacity}</strong>
                    </div>
                    <div>
                      <span>Price</span>
                      <strong>{Number(selectedClass.price || 0).toLocaleString()} EGP</strong>
                    </div>
                  </div>
                </div>
              )}

              {actionError && (
                <p style={{ color: '#ff6b6b', margin: '12px 0 0' }}>
                  {actionError}
                </p>
              )}

              <div className="booking-modal-footer">
                <button
                  type="button"
                  className="booking-cancel-btn"
                  onClick={closeModal}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="booking-save-btn"
                  disabled={saving || !form.userId || !form.classId}
                >
                  {saving ? 'Registering...' : 'Add Booking'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDetails && selectedBooking && (
        <div className="booking-overlay" onClick={() => setShowDetails(false)}>
          <div
            className="booking-modal details-modal"
            onClick={e => e.stopPropagation()}
          >
            <div className="booking-modal-header">
              <div>
                <h2>Booking Details</h2>
                <p>Complete information about this reservation.</p>
              </div>

              <button onClick={() => setShowDetails(false)}>
                <X size={20} />
              </button>
            </div>

            <div className="booking-details">
              <div className="booking-details-person">
                <div className="booking-avatar large">
                  {selectedBooking.memberName?.charAt(0)}
                </div>

                <div>
                  <h3>{selectedBooking.memberName}</h3>
                  <span>{selectedBooking.memberEmail}</span>
                </div>

                <span className="booking-confirmed-label">
                  {selectedBooking.status}
                </span>
              </div>

              <div className="booking-details-section">
                <h3>Reservation Information</h3>

                <div className="booking-detail-row">
                  <span><Dumbbell size={17} /> Class</span>
                  <strong>{selectedBooking.className}</strong>
                </div>

                <div className="booking-detail-row">
                  <span><CalendarDays size={17} /> Class Starts At</span>
                  <strong>{formatDateTime(selectedBooking.classStartsAt)}</strong>
                </div>

                <div className="booking-detail-row">
                  <span><Clock size={17} /> Booked On</span>
                  <strong>{formatDateTime(selectedBooking.createdAt)}</strong>
                </div>
              </div>
            </div>

            <div className="booking-modal-footer">
              <button
                className="booking-cancel-btn"
                onClick={() => setShowDetails(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {cancelBookingTarget && (
        <div className="booking-overlay" onClick={() => setCancelBookingTarget(null)}>
          <div
            className="booking-delete-modal"
            onClick={e => e.stopPropagation()}
          >
            <div className="booking-delete-icon">
              <Ban size={25} />
            </div>

            <button
              className="booking-delete-close"
              onClick={() => setCancelBookingTarget(null)}
            >
              <X size={19} />
            </button>

            <h2>Cancel Booking?</h2>

            <p>
              Cancel booking #{cancelBookingTarget.id} for
              <strong> {cancelBookingTarget.memberName}</strong>?
            </p>

            <div className="booking-delete-info">
              <span>{cancelBookingTarget.className}</span>
              <span>{formatDateTime(cancelBookingTarget.classStartsAt)}</span>
            </div>

            {actionError && <p style={{ color: '#ff6b6b' }}>{actionError}</p>}

            <div className="booking-delete-actions">
              <button
                className="booking-delete-cancel"
                onClick={() => setCancelBookingTarget(null)}
              >
                Keep Booking
              </button>

              <button
                className="booking-delete-confirm"
                onClick={handleCancelBooking}
                disabled={saving}
              >
                <Ban size={15} />
                {saving ? 'Cancelling...' : 'Cancel Booking'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default BookingsPage
