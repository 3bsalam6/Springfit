import { useMemo, useState } from 'react'
import {
  Search,
  Plus,
  Eye,
  Pencil,
  Trash2,
  X,
  CalendarDays,
  Clock,
  Users,
  CalendarCheck,
  Dumbbell,
  UserRound,
  MapPin
} from 'lucide-react'
import { bookingsService } from '../../../services/bookingsService'
import { classesService } from '../../../services/classesService'
import { usersService } from '../../../services/usersService'
import { useFetch } from '../../../hooks/useFetch'
import { LoadingState, ErrorState } from '../../../components/StatusMessage'
import './Bookings.css'

const emptyForm = {
  memberId: '',
  sessionId: ''
}

const formatDate = (date) => {
  if (!date) return '-'

  return new Date(`${date}T00:00:00`).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}

function BookingsPage() {
  const bookingsState = useFetch(bookingsService.getAll)
  const sessionsState = useFetch(classesService.getSessions)
  const membersState = useFetch(usersService.getAll)

  const loading =
    bookingsState.loading || sessionsState.loading || membersState.loading
  const error =
    bookingsState.error || sessionsState.error || membersState.error

  const reloadAll = () => {
    bookingsState.reload()
    sessionsState.reload()
    membersState.reload()
  }

  const bookings = bookingsState.data
  const sessions = sessionsState.data
  const members = membersState.data

  const [search, setSearch] = useState('')
  const [classFilter, setClassFilter] = useState('All')
  const [dateFilter, setDateFilter] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [showDetails, setShowDetails] = useState(false)
  const [editingBooking, setEditingBooking] = useState(null)
  const [selectedBooking, setSelectedBooking] = useState(null)
  const [deleteBooking, setDeleteBooking] = useState(null)
  const [form, setForm] = useState(emptyForm)

  const [saving, setSaving] = useState(false)
  const [actionError, setActionError] = useState('')

  const total = bookings.length
  const uniqueClients = new Set(bookings.map(b => b.memberName)).size
  const uniqueClasses = new Set(bookings.map(b => b.className)).size

  const selectedSession = sessions.find(
    session => String(session.id) === form.sessionId
  )

  const filteredBookings = useMemo(() => {
    const value = search.toLowerCase()

    return bookings
      .filter(booking => {
        const matchesSearch =
          booking.memberName?.toLowerCase().includes(value) ||
          booking.className?.toLowerCase().includes(value) ||
          booking.captainName?.toLowerCase().includes(value)

        const matchesClass =
          classFilter === 'All' || booking.className === classFilter

        const matchesDate =
          !dateFilter || booking.sessionDate === dateFilter

        return matchesSearch && matchesClass && matchesDate
      })
      .sort((a, b) => new Date(b.bookingDate) - new Date(a.bookingDate))
  }, [bookings, search, classFilter, dateFilter])

  const closeModal = () => {
    setShowModal(false)
    setEditingBooking(null)
    setForm(emptyForm)
    setActionError('')
  }

  const openAddModal = () => {
    setEditingBooking(null)
    setForm(emptyForm)
    setActionError('')
    setShowModal(true)
  }

  const openEditModal = (booking) => {
    setEditingBooking(booking)
    setForm({
      memberId: String(booking.memberId ?? ''),
      sessionId: String(booking.sessionId ?? '')
    })
    setActionError('')
    setShowModal(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const selectedMember = members.find(m => String(m.id) === form.memberId)

    if (!selectedMember || !selectedSession) return

    const payload = {
      memberId: selectedMember.id,
      sessionId: selectedSession.id
    }

    setSaving(true)
    setActionError('')

    try {
      if (editingBooking) {
        await bookingsService.update(editingBooking.id, payload)
      } else {
        await bookingsService.create(payload)
      }

      closeModal()
      await bookingsState.reload()
    } catch (err) {
      setActionError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteBooking) return

    setSaving(true)
    setActionError('')

    try {
      await bookingsService.remove(deleteBooking.id)

      if (selectedBooking?.id === deleteBooking.id) {
        setSelectedBooking(null)
        setShowDetails(false)
      }

      setDeleteBooking(null)
      await bookingsState.reload()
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
    setDateFilter('')
  }

  const renderTableBody = () => {
    if (loading) {
      return (
        <tr>
          <td colSpan="7"><LoadingState text="Loading bookings..." /></td>
        </tr>
      )
    }

    if (error) {
      return (
        <tr>
          <td colSpan="7"><ErrorState message={error} onRetry={reloadAll} /></td>
        </tr>
      )
    }

    if (filteredBookings.length === 0) {
      return (
        <tr>
          <td colSpan="7" className="booking-empty">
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

        <td>{booking.captainName}</td>
        <td>{formatDate(booking.sessionDate)}</td>
        <td>{booking.time}</td>
        <td>{formatDate(booking.bookingDate)}</td>

        <td>
          <div className="booking-actions">
            <button
              className="view-action"
              title="View Details"
              onClick={() => openDetails(booking)}
            >
              <Eye size={17} />
            </button>

            <button
              className="edit-action"
              title="Edit Booking"
              onClick={() => openEditModal(booking)}
            >
              <Pencil size={17} />
            </button>

            <button
              className="delete-action"
              title="Delete Booking"
              onClick={() => {
                setActionError('')
                setDeleteBooking(booking)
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
    <div className="bookings-page">

      <div className="bookings-header">
        <div>
          <h1>Bookings Management</h1>
          <p>Manage member reservations and track complete booking history.</p>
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
              placeholder="Search member, class or captain..."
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
            {[...new Set(bookings.map(b => b.className))].map(name => (
              <option key={name} value={name}>{name}</option>
            ))}
          </select>

          <input
            type="date"
            value={dateFilter}
            onChange={e => setDateFilter(e.target.value)}
            aria-label="Filter by session date"
          />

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
                <th>Captain</th>
                <th>Session Date</th>
                <th>Time</th>
                <th>Booked On</th>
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
                <h2>{editingBooking ? 'Edit Booking' : 'New Booking'}</h2>
                <p>Select a member and a gym session.</p>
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
                    Client
                  </label>

                  <select
                    id="booking-member"
                    value={form.memberId}
                    onChange={e => setForm({ ...form, memberId: e.target.value })}
                    required
                  >
                    <option value="">Choose a client</option>
                    {members.map(member => (
                      <option key={member.id} value={member.id}>
                        {member.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="booking-form-group full-width">
                  <label htmlFor="booking-session">
                    <Dumbbell size={15} />
                    Select Class Session
                  </label>

                  <select
                    id="booking-session"
                    value={form.sessionId}
                    onChange={e => setForm({ ...form, sessionId: e.target.value })}
                    required
                  >
                    <option value="">Choose a session</option>

                    {sessions.map(session => {
                      const bookedCount = bookings.filter(
                        booking =>
                          booking.sessionId === session.id &&
                          booking.id !== editingBooking?.id
                      ).length

                      const isFull = bookedCount >= session.capacity

                      return (
                        <option
                          key={session.id}
                          value={session.id}
                          disabled={isFull}
                        >
                          {session.className} - {formatDate(session.date)} - {session.time}
                          {isFull ? ' (Full)' : ''}
                        </option>
                      )
                    })}
                  </select>
                </div>

              </div>

              {selectedSession && (
                <div className="booking-session-preview">
                  <div className="booking-preview-heading">
                    <CalendarCheck size={18} />
                    <strong>Session Information</strong>
                  </div>

                  <div className="booking-preview-grid">
                    <div>
                      <span>Class</span>
                      <strong>{selectedSession.className}</strong>
                    </div>

                    <div>
                      <span>Captain</span>
                      <strong>{selectedSession.captainName}</strong>
                    </div>

                    <div>
                      <span>Date</span>
                      <strong>{formatDate(selectedSession.date)}</strong>
                    </div>

                    <div>
                      <span>Time</span>
                      <strong>{selectedSession.time}</strong>
                    </div>

                    <div>
                      <span>Location</span>
                      <strong>{selectedSession.location}</strong>
                    </div>

                    <div>
                      <span>Capacity</span>
                      <strong>{selectedSession.capacity}</strong>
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
                  disabled={saving || !form.memberId || !form.sessionId}
                >
                  {saving
                    ? 'Saving...'
                    : editingBooking ? 'Save Changes' : 'Add Booking'}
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
                  <span>Client</span>
                </div>

                <span className="booking-confirmed-label">
                  Confirmed Booking
                </span>
              </div>

              <div className="booking-details-section">
                <h3>Reservation Information</h3>

                <div className="booking-detail-row">
                  <span><Dumbbell size={17} /> Class</span>
                  <strong>{selectedBooking.className}</strong>
                </div>

                <div className="booking-detail-row">
                  <span><UserRound size={17} /> Captain</span>
                  <strong>{selectedBooking.captainName}</strong>
                </div>

                <div className="booking-detail-row">
                  <span><CalendarDays size={17} /> Session Date</span>
                  <strong>{formatDate(selectedBooking.sessionDate)}</strong>
                </div>

                <div className="booking-detail-row">
                  <span><Clock size={17} /> Session Time</span>
                  <strong>{selectedBooking.time}</strong>
                </div>

                <div className="booking-detail-row">
                  <span><MapPin size={17} /> Location</span>
                  <strong>{selectedBooking.location}</strong>
                </div>

                <div className="booking-detail-row">
                  <span><CalendarCheck size={17} /> Booking Date</span>
                  <strong>{formatDate(selectedBooking.bookingDate)}</strong>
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

      {deleteBooking && (
        <div className="booking-overlay" onClick={() => setDeleteBooking(null)}>
          <div
            className="booking-delete-modal"
            onClick={e => e.stopPropagation()}
          >
            <div className="booking-delete-icon">
              <Trash2 size={25} />
            </div>

            <button
              className="booking-delete-close"
              onClick={() => setDeleteBooking(null)}
            >
              <X size={19} />
            </button>

            <h2>Delete Booking?</h2>

            <p>
              Are you sure you want to delete the booking for
              <strong> {deleteBooking.memberName}</strong>?
            </p>

            <div className="booking-delete-info">
              <span>{deleteBooking.className}</span>
              <span>{formatDate(deleteBooking.sessionDate)}</span>
            </div>

            {actionError && <p style={{ color: '#ff6b6b' }}>{actionError}</p>}

            <div className="booking-delete-actions">
              <button
                className="booking-delete-cancel"
                onClick={() => setDeleteBooking(null)}
              >
                Keep Booking
              </button>

              <button
                className="booking-delete-confirm"
                onClick={handleDelete}
                disabled={saving}
              >
                <Trash2 size={15} />
                {saving ? 'Deleting...' : 'Delete Booking'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default BookingsPage