import { useEffect, useMemo, useState } from 'react'
import {
  CalendarDays,
  Clock,
  CheckCircle2,
  XCircle,
  ClipboardCheck,
  Dumbbell,
  TrendingUp,
  CalendarCheck,
  Lock,
  Check,
  AlertCircle
} from 'lucide-react'
import { attendanceService } from '../../../services/attendanceService'
import { useFetch } from '../../../hooks/useFetch'
import { LoadingState, ErrorState } from '../../../components/StatusMessage'
import './Attendance.css'


const getToday = () => {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

function formatDate(date) {
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  })
}


function Attendance() {
  const {
    data: sessions,
    loading,
    error,
    reload
  } = useFetch(attendanceService.getMine)

  const [filter, setFilter] = useState('All')
  const [showMessage, setShowMessage] = useState(false)
  const [saving, setSaving] = useState(false)
  const [actionError, setActionError] = useState('')

  const today = getToday()

  const todaySession = sessions.find((session) => session.date === today)

  
  const historySessions = useMemo(
    () =>
      sessions
        .filter(
          (session) =>
            session.date < today ||
            session.status === 'Present' ||
            session.status === 'Absent'
        )
        .sort((a, b) => b.date.localeCompare(a.date)),
    [sessions, today]
  )

  const attended = historySessions.filter((s) => s.status === 'Present').length
  const absent = historySessions.filter((s) => s.status === 'Absent').length

  const totalRecorded = attended + absent

  const attendanceRate = totalRecorded
    ? Math.round((attended / totalRecorded) * 100)
    : 0

  const filteredSessions = useMemo(
    () => historySessions.filter(
      (session) => filter === 'All' || session.status === filter
    ),
    [historySessions, filter]
  )

  const upcomingCount = sessions.filter((s) => s.date > today).length

  useEffect(() => {
    if (!showMessage) return undefined

    const timer = setTimeout(() => setShowMessage(false), 3000)
    return () => clearTimeout(timer)
  }, [showMessage])

  const markAttendance = async () => {
    if (!todaySession || todaySession.status !== 'Not Marked') return

    setSaving(true)
    setActionError('')

    try {
      await attendanceService.checkIn(todaySession.id)
      await reload()
      setShowMessage(true)
    } catch (err) {
      setActionError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <LoadingState text="Loading attendance..." />
  if (error) return <ErrorState message={error} onRetry={reload} />

  return (
    <div className="captain-personal-attendance">
      <div className="personal-attendance-heading">
        <div>
          <span className="personal-attendance-eyebrow">
            CAPTAIN WORKSPACE
          </span>
          <h1>My Attendance</h1>
          <p>Track your personal attendance and session history.</p>
        </div>

        <div className="personal-attendance-heading-icon">
          <ClipboardCheck size={25} />
        </div>
      </div>

      <div className="personal-attendance-stats">
        <div className="personal-stat-card">
          <div className="personal-stat-icon orange">
            <CalendarCheck size={21} />
          </div>
          <div>
            <span>Total Sessions</span>
            <h2>{totalRecorded}</h2>
            <p>Recorded sessions</p>
          </div>
        </div>

        <div className="personal-stat-card">
          <div className="personal-stat-icon green">
            <CheckCircle2 size={21} />
          </div>
          <div>
            <span>Attended</span>
            <h2>{attended}</h2>
            <p>Sessions attended</p>
          </div>
        </div>

        <div className="personal-stat-card">
          <div className="personal-stat-icon red">
            <XCircle size={21} />
          </div>
          <div>
            <span>Absent</span>
            <h2>{absent}</h2>
            <p>Missed sessions</p>
          </div>
        </div>

        <div className="personal-stat-card">
          <div className="personal-stat-icon purple">
            <TrendingUp size={21} />
          </div>
          <div>
            <span>Attendance Rate</span>
            <h2>{attendanceRate}%</h2>
            <p>Your attendance record</p>
          </div>
        </div>
      </div>

      <div className="personal-attendance-grid">
        <section className="today-attendance-card">
          <div className="today-card-heading">
            <div>
              <span className="today-card-eyebrow">TODAY'S SESSION</span>
              <h2>Daily Check-in</h2>
            </div>
            <div className="today-card-icon">
              <CalendarDays size={22} />
            </div>
          </div>

          {todaySession ? (
            <>
              <div className="today-class-info">
                <div className="today-class-icon">
                  <Dumbbell size={22} />
                </div>
                <div>
                  <h3>{todaySession.className}</h3>
                  <span>Your assigned session</span>
                </div>
              </div>

              <div className="today-session-details">
                <div>
                  <CalendarDays size={16} />
                  <span>{formatDate(todaySession.date)}</span>
                </div>
                <div>
                  <Clock size={16} />
                  <span>{todaySession.time}</span>
                </div>
              </div>

              {todaySession.status === 'Not Marked' ? (
                <>
                  <div className="checkin-notice">
                    <AlertCircle size={17} />
                    <span>
                      Your attendance has not been recorded yet.
                    </span>
                  </div>

                  {actionError && (
                    <p style={{ color: '#ff6b6b' }}>{actionError}</p>
                  )}

                  <button
                    className="personal-checkin-btn"
                    onClick={markAttendance}
                    disabled={saving}
                  >
                    <Check size={18} />
                    {saving ? 'Saving...' : 'Mark My Attendance'}
                  </button>
                </>
              ) : (
                <div className="checkin-completed">
                  <CheckCircle2 size={19} />
                  <div>
                    <strong>Attendance Recorded</strong>
                    <span>Your attendance has been submitted.</span>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="no-today-session">
              <CalendarDays size={28} />
              <h3>No session today</h3>
              <p>You don't have an assigned session today.</p>
            </div>
          )}
        </section>

        <section className="personal-attendance-summary">
          <div className="personal-summary-heading">
            <h2>Attendance Overview</h2>
            <span>Recorded Sessions</span>
          </div>

          <div className="personal-rate">
            <div className="personal-rate-number">
              <strong>{attendanceRate}%</strong>
              <span>Attendance rate</span>
            </div>

            <div className="personal-rate-circle">
              <svg viewBox="0 0 120 120">
                <circle
                  className="rate-circle-background"
                  cx="60"
                  cy="60"
                  r="48"
                />
                <circle
                  className="rate-circle-progress"
                  cx="60"
                  cy="60"
                  r="48"
                  style={{
                    strokeDasharray: `${attendanceRate * 3.016} 301.6`
                  }}
                />
              </svg>
              <div className="rate-circle-label">
                {attendanceRate}%
              </div>
            </div>
          </div>

          <div className="personal-summary-legend">
            <div>
              <span className="legend-dot attended-dot" />
              <span>Attended</span>
              <strong>{attended}</strong>
            </div>
            <div>
              <span className="legend-dot absent-dot" />
              <span>Absent</span>
              <strong>{absent}</strong>
            </div>
          </div>

          <p className="personal-summary-note">
            Your attendance rate is calculated from your recorded sessions.
          </p>
        </section>
      </div>

      <section className="personal-history-section">
        <div className="personal-history-heading">
          <div>
            <h2>Attendance History</h2>
            <p>Review your previous sessions and attendance records.</p>
          </div>

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="personal-history-filter"
          >
            <option value="All">All Records</option>
            <option value="Present">Attended</option>
            <option value="Absent">Absent</option>
          </select>
        </div>

        <div className="personal-history-table-wrapper">
          <table className="personal-history-table">
            <thead>
              <tr>
                <th>CLASS</th>
                <th>SESSION DATE</th>
                <th>TIME</th>
                <th>STATUS</th>
                <th>RECORD</th>
              </tr>
            </thead>

            <tbody>
              {filteredSessions.map((session) => (
                <tr key={session.id}>
                  <td>
                    <div className="history-class-name">
                      <div className="history-class-icon">
                        <Dumbbell size={16} />
                      </div>
                      <strong>{session.className}</strong>
                    </div>
                  </td>

                  <td>{formatDate(session.date)}</td>
                  <td>{session.time}</td>

                  <td>
                    <span
                      className={`personal-history-status ${session.status?.toLowerCase()}`}
                    >
                      {session.status === 'Present' && <CheckCircle2 size={14} />}
                      {session.status === 'Absent' && <XCircle size={14} />}
                      {session.status}
                    </span>
                  </td>

                  <td>
                    <span className="locked-record">
                      <Lock size={13} />
                      Read only
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredSessions.length === 0 && (
            <div className="personal-history-empty">
              <CalendarDays size={30} />
              <h3>No attendance records</h3>
              <p>No sessions match the selected filter.</p>
            </div>
          )}
        </div>
      </section>

      <section className="upcoming-personal-session">
        <div className="upcoming-session-icon">
          <Clock size={20} />
        </div>
        <div>
          <strong>Upcoming Sessions</strong>
          <p>
            {upcomingCount} upcoming session(s). Attendance will be
            available on the session date only.
          </p>
        </div>
      </section>

      {showMessage && (
        <div className="attendance-success-message">
          <CheckCircle2 size={17} />
          Your attendance has been recorded successfully.
        </div>
      )}
    </div>
  )
}

export default Attendance