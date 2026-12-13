import { useCallback, useEffect, useMemo, useState } from 'react'
import { CalendarDays, Users, Dumbbell, CheckCircle2, XCircle, Plus, X } from 'lucide-react'
import { useAuth } from '../../../context/AuthContext'
import { classesService } from '../../../services/classesService'
import { bookingsService } from '../../../services/bookingsService'
import { usersService } from '../../../services/usersService'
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
  const membersState = useFetch(usersService.getMembers)

  const [selectedClassId, setSelectedClassId] = useState('')
  const activeClassId = selectedClassId || (myClasses[0] ? String(myClasses[0].id) : '')

  const [bookingsState, setBookingsState] = useState({
    classId: '',
    items: [],
    error: ''
  })

  const [showBookModal, setShowBookModal] = useState(false)
  const [memberId, setMemberId] = useState('')
  const [saving, setSaving] = useState(false)
  const [actionError, setActionError] = useState('')

  const loadBookings = useCallback((classId) => {
    if (!classId) return
    bookingsService
      .getByClass(classId)
      .then((res) => {
        setBookingsState({ classId, items: res || [], error: '' })
      })
      .catch((err) => {
        setBookingsState({ classId, items: [], error: err.message })
      })
  }, [])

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

  const memberMap = useMemo(
    () => new Map(membersState.data.map(m => [m.id, m])),
    [membersState.data]
  )

  const handleRegisterMember = async (e) => {
    e.preventDefault()
    if (!activeClassId || !memberId) return

    setSaving(true)
    setActionError('')
    try {
      await bookingsService.create(Number(activeClassId), Number(memberId))
      setShowBookModal(false)
      setMemberId('')
      await reload()
      loadBookings(activeClassId)
    } catch (err) {
      setActionError(err.message)
    } finally {
      setSaving(false)
    }
  }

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
          <p>Inspect live reservations and register trainees into your classes.</p>
        </div>

        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <select
            className="personal-history-filter"
            value={activeClassId}
            onChange={e => setSelectedClassId(e.target.value)}
          >
            {myClasses.map(cls => (
              <option key={cls.id} value={cls.id}>
                {cls.name} ({formatDateTime(cls.startTime)})
              </option>
            ))}
          </select>

          {myClasses.length > 0 && selectedClass?.status === 'ACTIVE' && (
            <button
              className="personal-checkin-btn"
              style={{ width: 'auto', padding: '11px 18px', marginTop: 0 }}
              onClick={() => {
                setActionError('')
                setMemberId('')
                setShowBookModal(true)
              }}
            >
              <Plus size={17} />
              Register Trainee
            </button>
          )}
        </div>
      </div>

      {myClasses.length === 0 ? (
        <div className="personal-history-section">
          <div className="personal-history-empty">
            <Dumbbell size={32} />
            <h3>No Classes Yet</h3>
            <p>Create a class in My Classes to inspect its bookings.</p>
          </div>
        </div>
      ) : (
        <>
          <div className="personal-attendance-stats">
            <div className="personal-stat-card">
              <div className="personal-stat-icon orange">
                <Dumbbell size={20} />
              </div>
              <div>
                <span>Selected Class</span>
                <h2>{selectedClass?.name}</h2>
                <p>{selectedClass?.bookedCount}/{selectedClass?.capacity} capacity</p>
              </div>
            </div>

            <div className="personal-stat-card">
              <div className="personal-stat-icon purple">
                <Users size={20} />
              </div>
              <div>
                <span>Total Bookings</span>
                <h2>{bookings.length}</h2>
                <p>Recorded reservations</p>
              </div>
            </div>

            <div className="personal-stat-card">
              <div className="personal-stat-icon green">
                <CheckCircle2 size={20} />
              </div>
              <div>
                <span>Confirmed</span>
                <h2>{confirmedCount}</h2>
                <p>Active spots</p>
              </div>
            </div>

            <div className="personal-stat-card">
              <div className="personal-stat-icon red">
                <XCircle size={20} />
              </div>
              <div>
                <span>Cancelled</span>
                <h2>{cancelledCount}</h2>
                <p>Released spots</p>
              </div>
            </div>
          </div>

          <div className="personal-history-section">
            <div className="personal-history-heading">
              <div>
                <h2>Bookings List</h2>
                <p>Trainees registered for {selectedClass?.name}</p>
              </div>
            </div>

            {bookingsLoading && <LoadingState text="Loading class bookings..." />}
            {bookingsError && <ErrorState message={bookingsError} />}

            {!bookingsLoading && !bookingsError && (
              bookings.length === 0 ? (
                <div className="personal-history-empty">
                  <Users size={30} />
                  <h3>No Bookings Found</h3>
                  <p>No members have booked this class yet.</p>
                </div>
              ) : (
                <div className="personal-history-table-wrapper">
                  <table className="personal-history-table">
                    <thead>
                      <tr>
                        <th>Booking</th>
                        <th>Trainee</th>
                        <th>Status</th>
                        <th>Booked At</th>
                        <th>Cancelled At</th>
                      </tr>
                    </thead>
                    <tbody>
                      {bookings.map(b => {
                        const member = memberMap.get(b.userId)
                        return (
                          <tr key={b.id}>
                            <td>
                              <div className="history-class-name">
                                <div className="history-class-icon">
                                  <Dumbbell size={16} />
                                </div>
                                <strong>Booking #{b.id}</strong>
                              </div>
                            </td>
                            <td>{member ? `${member.fullName} (#${b.userId})` : `Member #${b.userId}`}</td>
                            <td>
                              <span
                                className={`personal-history-status ${
                                  b.status === 'CONFIRMED' ? 'present' : 'absent'
                                }`}
                              >
                                {b.status}
                              </span>
                            </td>
                            <td>
                              <CalendarDays size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                              {formatDateTime(b.createdAt)}
                            </td>
                            <td>{b.cancelledAt ? formatDateTime(b.cancelledAt) : '-'}</td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )
            )}
          </div>
        </>
      )}

      {showBookModal && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
          }}
          onClick={() => setShowBookModal(false)}
        >
          <div
            style={{
              background: '#1c1f27',
              padding: 24,
              borderRadius: 16,
              width: '100%',
              maxWidth: 440,
              border: '1px solid #2e323d',
              color: '#fff'
            }}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div>
                <h2 style={{ margin: 0, fontSize: 20 }}>Register Trainee</h2>
                <p style={{ margin: '4px 0 0', fontSize: 13, color: '#9ca3af' }}>
                  Book a member into {selectedClass?.name}
                </p>
              </div>
              <button
                onClick={() => setShowBookModal(false)}
                style={{ background: 'transparent', border: 'none', color: '#9ca3af', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleRegisterMember} style={{ display: 'grid', gap: 14 }}>
              <select
                value={memberId}
                onChange={e => setMemberId(e.target.value)}
                required
                style={{ padding: 12, borderRadius: 10, background: '#14171f', color: '#fff', border: '1px solid #303440' }}
              >
                <option value="">Choose a trainee (MEMBER)</option>
                {membersState.data.map(m => (
                  <option key={m.id} value={m.id}>
                    {m.fullName} ({m.email})
                  </option>
                ))}
              </select>

              {actionError && <small style={{ color: '#ff6b6b' }}>{actionError}</small>}

              <button
                type="submit"
                className="personal-checkin-btn"
                disabled={saving || !memberId}
                style={{ marginTop: 4 }}
              >
                {saving ? 'Registering...' : 'Confirm Booking'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Attendance
