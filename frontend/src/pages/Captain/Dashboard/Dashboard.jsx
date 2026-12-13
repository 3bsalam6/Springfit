import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Dumbbell,
  CalendarDays,
  Users,
  Clock,
  CheckCircle2,
  TrendingUp,
  ArrowUpRight,
  ClipboardList,
  Activity,
  Target,
  ChevronRight
} from 'lucide-react'

import { useAuth } from '../../../context/AuthContext'
import { dashboardService } from '../../../services/dashboardService'
import { useFetch } from '../../../hooks/useFetch'
import { LoadingState, ErrorState } from '../../../components/StatusMessage'
import './Dashboard.css'

const statsConfig = [
  { key: 'totalClasses', title: 'Total Classes', note: 'Created by you', icon: Dumbbell, type: 'lime' },
  { key: 'activeMembers', title: 'Booked Spots', note: 'Across your classes', icon: Users, type: 'blue' },
  { key: 'completedSessions', title: 'Completed Classes', note: 'Finished sessions', icon: CheckCircle2, type: 'lime' },
  { key: 'confirmedBookings', title: 'Confirmed Bookings', note: 'Active reservations', icon: ClipboardList, type: 'yellow' }
]

const scheduleColors = ['lime', 'blue', 'purple']

const formatDateTime = (iso) => {
  if (!iso) return '-'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return d.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const fetchDashboard = useCallback(
    () => dashboardService.getCaptainDashboard(user?.id),
    [user?.id]
  )

  const { data, loading, error, reload } = useFetch(fetchDashboard, null)

  const todayClasses = data?.todayClasses || []

  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  })

  return (
    <div className="captain-dashboard">

      <div className="captain-dashboard-heading">
        <div>
          <span>YOUR WORKSPACE</span>
          <h1>Dashboard</h1>
          <p>Live overview of your fitness classes and bookings.</p>
        </div>

        <div className="captain-date">
          <CalendarDays size={16} />
          <span>{todayLabel}</span>
        </div>
      </div>

      {loading && <LoadingState text="Loading dashboard..." />}
      {error && <ErrorState message={error} onRetry={reload} />}

      {data && (
        <>
          <section className="captain-welcome-card">
            <div className="welcome-content">
              <span className="welcome-label">
                COACH WORKSPACE
              </span>

              <h2>
                Welcome back,
                <span> {user?.name}</span>
              </h2>

              <p>
                You have {data.scheduledCount ?? 0} scheduled class
                {data.scheduledCount === 1 ? '' : 'es'} and{' '}
                {data.confirmedBookings ?? 0} confirmed booking
                {data.confirmedBookings === 1 ? '' : 's'}.
              </p>
            </div>

            <div className="welcome-decoration">
              <Dumbbell size={125} strokeWidth={1} />
              <div className="decoration-circle"></div>
            </div>
          </section>

          <section className="captain-overview">
            <div className="section-heading">
              <h2>Overview</h2>
            </div>

            <div className="captain-stats-grid">
              {statsConfig.map((stat) => {
                const Icon = stat.icon

                return (
                  <div className="captain-stat-card" key={stat.key}>
                    <div className="stat-card-top">
                      <span>{stat.title}</span>

                      <div className={`stat-icon ${stat.type}`}>
                        <Icon size={19} />
                      </div>
                    </div>

                    <h3>{data[stat.key] ?? 0}</h3>

                    <p>
                      <TrendingUp size={12} />
                      {stat.note}
                    </p>
                  </div>
                )
              })}
            </div>
          </section>

          <div className="captain-dashboard-grid">

            <section className="captain-panel schedule-panel">
              <div className="panel-heading">
                <div>
                  <h2>Scheduled Classes</h2>
                  <p>Your upcoming training sessions</p>
                </div>

                <span className="panel-count">
                  {todayClasses.length} Classes
                </span>
              </div>

              <div className="schedule-list">
                {todayClasses.length === 0 && (
                  <p style={{ color: '#9ca3af', padding: '12px 0' }}>
                    No scheduled classes yet.
                  </p>
                )}

                {todayClasses.map((item, index) => (
                  <div className="schedule-item" key={item.id}>
                    <div
                      className={`schedule-indicator ${scheduleColors[index % scheduleColors.length]}`}
                    ></div>

                    <div className="schedule-info">
                      <h3>{item.name}</h3>

                      <div className="schedule-meta">
                        <span>
                          <Clock size={13} />
                          {formatDateTime(item.startTime)}
                        </span>

                        <span>
                          <Users size={13} />
                          {item.bookedCount}/{item.capacity} Booked
                        </span>
                      </div>
                    </div>

                    <span className="schedule-status">
                      {item.status}
                    </span>

                    <ChevronRight size={17} className="schedule-arrow" />
                  </div>
                ))}
              </div>

              <button
                className="panel-footer-btn"
                onClick={() => navigate('/captain/classes')}
              >
                Manage My Classes
                <ArrowUpRight size={15} />
              </button>
            </section>

            <section className="captain-panel tips-panel">
              <div className="panel-heading">
                <div>
                  <h2>Coach Tips</h2>
                  <p>Keep your schedule organized</p>
                </div>
              </div>

              <div className="tip-card lime-tip">
                <div className="tip-title">
                  <Activity size={17} />
                  <strong>Avoid Time Overlaps</strong>
                </div>

                <p>
                  Class Service prevents scheduling overlapping sessions for the
                  same coach automatically.
                </p>
              </div>

              <div className="tip-card blue-tip">
                <div className="tip-title">
                  <Target size={17} />
                  <strong>Track Class Bookings</strong>
                </div>

                <p>
                  Check the Class Bookings tab to inspect all members who reserved
                  spots in your sessions.
                </p>
              </div>
            </section>

          </div>
        </>
      )}
    </div>
  )
}

export default Dashboard
