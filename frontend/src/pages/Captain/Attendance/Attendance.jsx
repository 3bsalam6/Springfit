import { useCallback, useEffect, useState } from 'react'
import { CalendarDays, Users, Dumbbell, CheckCircle2, XCircle } from 'lucide-react'
import { useAuth } from '../../../context/AuthContext'
import { classesService } from '../../../services/classesService'
import { bookingsService } from '../../../services/bookingsService'
import { useFetch } from '../../../hooks/useFetch'
import { LoadingState, ErrorState } from '../../../components/StatusMessage'
import './Attendance.css'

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

function Attendance() {
  const { user } = useAuth()
  const coachId = user?.id

  const fetchMine = useCallback(
    () => classesService.getMine(coachId),
    [coachId]
  )
  const { data: myClasses, loading, error, reload } = useFetch(fetchMine)

  const [selectedClassId, setSelectedClassId] = useState('')
  const activeClassId = selectedClassId || (myClasses[0] ? String(myClasses[0].id) : '')

  const [bookingsState, setBookingsState] = useState({
    classId: '',
    items: [],
    error: ''
  })

  useEffect(() => {
    if (!activeClassId) return
    let active = true

    bookingsService
      .getByClass(activeClassId)
      .then((res) => {
        if (active) {
          setBookingsState({ classId: activeClassId, items: res || [], error: '' })
        }
      })
      .catch((err) => {
        if (active) {
          setBookingsState({ classId: activeClassId, items: [], error: err.message })
        }
      })

    return () => {
      active = false
    }
  }, [activeClassId])

  if (loading) return <LoadingState text="Loading your classes..." />
  if (error) return <ErrorState message={error} onRetry={reload} />

  const bookingsLoading = Boolean(activeClassId) && bookingsState.classId !== activeClassId
  const bookings = bookingsState.classId === activeClassId ? bookingsState.items : []
  const bookingsError = bookingsState.classId === activeClassId ? bookingsState.error : ''

  const selectedClass = myClasses.find(c => String(c.id) === activeClassId)
  const confirmedCount = bookings.filter(b => b.status === 'CONFIRMED').length
  const cancelledCount = bookings.filter(b => b.status === 'CANCELLED').length

  return (
    <div className="captain-personal-attendance">
      <div className="personal-attendance-heading">
        <div>
          <span className="personal-attendance-eyebrow">
            CAPTAIN WORKSPACE
          </span>
          <h1>Class Bookings Roster</h1>
          <p>Inspect live reservations per class via Booking Service.</p>
        </div>

        <select
          value={activeClassId}
          onChange={e => setSelectedClassId(e.target.value)}
          style={{
            padding: '10px 14px',
            borderRadius: 10,
            background: '#22252e',
            color: '#fff',
            border: '1px solid #3a3d47'
          }}
        >
          {myClasses.map(cls => (
            <option key={cls.id} value={cls.id}>
              {cls.name} ({formatDateTime(cls.startTime)})
            </option>
          ))}
        </select>
      </div>

      {myClasses.length === 0 ? (
        <div className="attendance-history-panel">
          <p style={{ color: '#9ca3af', padding: 16 }}>
            You haven&apos;t created any classes yet. Create one in My Classes to view its bookings.
          </p>
        </div>
      ) : (
        <>
          <div className="attendance-stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 24 }}>
            <div className="captain-stat-card">
              <div className="stat-card-top">
                <span>Selected Class</span>
                <Dumbbell size={18} />
              </div>
              <h3>{selectedClass?.name}</h3>
            </div>

            <div className="captain-stat-card">
              <div className="stat-card-top">
                <span>Total Bookings</span>
                <Users size={18} />
              </div>
              <h3>{bookings.length}</h3>
            </div>

            <div className="captain-stat-card">
              <div className="stat-card-top">
                <span>Confirmed</span>
                <CheckCircle2 size={18} />
              </div>
              <h3>{confirmedCount}</h3>
            </div>

            <div className="captain-stat-card">
              <div className="stat-card-top">
                <span>Cancelled</span>
                <XCircle size={18} />
              </div>
              <h3>{cancelledCount}</h3>
            </div>
          </div>

          <div className="attendance-history-panel">
            {bookingsLoading && <LoadingState text="Loading class bookings..." />}
            {bookingsError && <ErrorState message={bookingsError} />}

            {!bookingsLoading && !bookingsError && (
              bookings.length === 0 ? (
                <p style={{ color: '#9ca3af', padding: 16 }}>
                  No bookings found for this class yet.
                </p>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ textAlign: 'left', borderBottom: '1px solid #30323b', color: '#9ca3af' }}>
                        <th style={{ padding: 12 }}>Booking ID</th>
                        <th style={{ padding: 12 }}>Member ID</th>
                        <th style={{ padding: 12 }}>Status</th>
                        <th style={{ padding: 12 }}>Booked At</th>
                        <th style={{ padding: 12 }}>Cancelled At</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookings.map(b => (
                        <tr key={b.id} style={{ borderBottom: '1px solid #262933' }}>
                          <td style={{ padding: 12 }}>#{b.id}</td>
                          <td style={{ padding: 12 }}>Member #{b.userId}</td>
                          <td style={{ padding: 12 }}>{b.status}</td>
                          <td style={{ padding: 12 }}>
                            <CalendarDays size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                            {formatDateTime(b.createdAt)}
                          </td>
                          <td style={{ padding: 12 }}>{b.cancelledAt ? formatDateTime(b.cancelledAt) : '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            )}
          </div>
        </>
      )}
    </div>
  )
}

export default Attendance
