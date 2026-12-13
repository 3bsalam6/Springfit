import { useMemo, useState } from 'react'
import {
  Search,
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
  const [showDetails, setShowDetails] = useState(false)
  const [selectedBooking, setSelectedBooking] = useState(null)
  const [cancelBookingTarget, setCancelBookingTarget] = useState(null)

  const [saving, setSaving] = useState(false)
  const [actionError, setActionError] = useState('')

  const total = enrichedBookings.length
  const uniqueClients = new Set(enrichedBookings.map(b => b.userId)).size
  const uniqueClasses = new Set(enrichedBookings.map(b => b.classId)).size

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
          <p>View and cancel member class bookings.</p>
        </div>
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
