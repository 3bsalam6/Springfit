import { useMemo, useState } from 'react'
import { Dumbbell, Ban, CalendarDays } from 'lucide-react'
import { bookingsService } from '../../services/bookingsService'
import { classesService } from '../../services/classesService'
import { useFetch } from '../../hooks/useFetch'
import { LoadingState, ErrorState } from '../../components/StatusMessage'
import '../Admin/Bookings/Bookings.css'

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

function MemberBookings() {
  const bookingsState = useFetch(bookingsService.getAll)
  const classesState = useFetch(classesService.getAll)

  const [cancellingId, setCancellingId] = useState(null)
  const [actionError, setActionError] = useState('')

  const bookings = useMemo(() => {
    const classMap = new Map(classesState.data.map(c => [c.id, c]))
    return bookingsState.data.map(b => ({
      ...b,
      className: classMap.get(b.classId)?.name || `Class #${b.classId}`
    }))
  }, [bookingsState.data, classesState.data])

  const handleCancel = async (bookingId) => {
    setCancellingId(bookingId)
    setActionError('')
    try {
      await bookingsService.cancel(bookingId)
      await bookingsState.reload()
    } catch (err) {
      setActionError(err.message)
    } finally {
      setCancellingId(null)
    }
  }

  if (bookingsState.loading || classesState.loading) {
    return <LoadingState text="Loading your bookings..." />
  }
  if (bookingsState.error) {
    return <ErrorState message={bookingsState.error} onRetry={bookingsState.reload} />
  }

  return (
    <div className="bookings-page">
      <div className="bookings-header">
        <div>
          <h1>My Bookings</h1>
          <p>View or cancel your reserved classes before they start.</p>
        </div>
      </div>

      {actionError && <ErrorState message={actionError} />}

      <div className="bookings-table-container">
        <div className="bookings-table-wrapper">
          <table className="bookings-table">
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Class</th>
                <th>Starts At</th>
                <th>Booked On</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {bookings.length === 0 ? (
                <tr>
                  <td colSpan="6" className="booking-empty">
                    <CalendarDays size={30} />
                    <strong>No bookings yet</strong>
                    <span>Head to Classes to reserve a spot.</span>
                  </td>
                </tr>
              ) : (
                bookings.map(b => (
                  <tr key={b.id}>
                    <td>#{b.id}</td>
                    <td>
                      <div className="booking-class-name">
                        <Dumbbell size={15} />
                        {b.className}
                      </div>
                    </td>
                    <td>{formatDateTime(b.classStartsAt)}</td>
                    <td>{formatDateTime(b.createdAt)}</td>
                    <td>{b.status}</td>
                    <td>
                      {b.status === 'CONFIRMED' && (
                        <button
                          className="delete-action"
                          disabled={cancellingId === b.id}
                          onClick={() => handleCancel(b.id)}
                          title="Cancel booking"
                        >
                          <Ban size={16} />
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default MemberBookings
