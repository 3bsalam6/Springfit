import { useState } from 'react'
import { Dumbbell, CalendarDays, Clock, DollarSign, CalendarCheck } from 'lucide-react'
import { classesService } from '../../services/classesService'
import { bookingsService } from '../../services/bookingsService'
import { useFetch } from '../../hooks/useFetch'
import { LoadingState, ErrorState } from '../../components/StatusMessage'
import '../Admin/Classes/Classes.css'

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

function MemberClasses() {
  const { data: classes, loading, error, reload } = useFetch(classesService.getAll)
  const [savingId, setSavingId] = useState(null)
  const [actionError, setActionError] = useState('')
  const [actionMessage, setActionMessage] = useState('')

  const handleBook = async (classId) => {
    setSavingId(classId)
    setActionError('')
    setActionMessage('')
    try {
      await bookingsService.create(classId)
      setActionMessage('Class booked successfully!')
      await reload()
    } catch (err) {
      setActionError(err.message)
    } finally {
      setSavingId(null)
    }
  }

  if (loading) return <LoadingState text="Loading gym classes..." />
  if (error) return <ErrorState message={error} onRetry={reload} />

  return (
    <div className="classes-page">
      <div className="classes-header">
        <div>
          <h1>Available Gym Classes</h1>
          <p>Requires an active membership to reserve a spot</p>
        </div>
      </div>

      {actionError && <ErrorState message={actionError} />}
      {actionMessage && (
        <div style={{ padding: '12px 16px', marginBottom: 18, borderRadius: 10, background: 'rgba(34,197,94,0.12)', color: '#4ade80' }}>
          {actionMessage}
        </div>
      )}

      <div className="classes-grid">
        {classes.length === 0 ? (
          <div className="classes-empty">
            <Dumbbell size={38} />
            <h3>No Classes Available</h3>
            <p>Check back later for upcoming schedules.</p>
          </div>
        ) : (
          classes.map(item => {
            const booked = Number(item.bookedCount || 0)
            const capacity = Number(item.capacity || 0)
            const isFull = booked >= capacity
            const canBook = item.status === 'SCHEDULED' && !isFull

            return (
              <div className="class-card" key={item.id}>
                <div className="class-card-top">
                  <div className="class-type-icon">
                    <Dumbbell size={23} />
                  </div>
                  <span className={`class-status ${item.status?.toLowerCase()}`}>
                    {item.status}
                  </span>
                </div>

                <div className="class-card-title">
                  <h3>{item.name}</h3>
                  <span>Class #{item.id}</span>
                </div>

                <div className="class-info-list">
                  <div>
                    <CalendarDays size={16} />
                    <span>Start: {formatDateTime(item.startTime)}</span>
                  </div>
                  <div>
                    <Clock size={16} />
                    <span>End: {formatDateTime(item.endTime)}</span>
                  </div>
                  <div>
                    <DollarSign size={16} />
                    <span>{Number(item.price || 0).toLocaleString()} EGP</span>
                  </div>
                  {item.description && <div><span>{item.description}</span></div>}
                </div>

                <div className="class-capacity">
                  <div className="capacity-heading">
                    <span>Capacity</span>
                    <strong>{booked}/{capacity}</strong>
                  </div>
                  <div className="capacity-track">
                    <div
                      className="capacity-fill"
                      style={{ width: `${capacity ? Math.min((booked / capacity) * 100, 100) : 0}%` }}
                    />
                  </div>
                  <p>{Math.max(capacity - booked, 0)} spots remaining</p>
                </div>

                <div className="class-card-actions">
                  <button
                    className="class-edit-btn"
                    disabled={!canBook || savingId === item.id}
                    onClick={() => handleBook(item.id)}
                  >
                    <CalendarCheck size={15} />
                    {savingId === item.id
                      ? 'Booking...'
                      : isFull
                        ? 'Full'
                        : item.status !== 'SCHEDULED'
                          ? item.status
                          : 'Book Spot'}
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

export default MemberClasses
