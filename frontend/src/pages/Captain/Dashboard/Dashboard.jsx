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
  { key: 'totalClasses', title: 'Total Classes', note: 'Assigned to you', icon: Dumbbell, type: 'lime' },
  { key: 'activeMembers', title: 'Active Members', note: 'Across your classes', icon: Users, type: 'blue' },
  { key: 'completedSessions', title: 'Completed Sessions', note: 'This month', icon: CheckCircle2, type: 'lime' },
  { key: 'pendingRequests', title: 'Pending Requests', note: 'Waiting for approval', icon: ClipboardList, type: 'yellow' }
]

const scheduleColors = ['lime', 'blue', 'purple']

function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()

  const { data, loading, error, reload } = useFetch(
    dashboardService.getCaptainDashboard,
    null
  )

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
          <p>Here's what's happening with your fitness sessions.</p>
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
                PREMIUM CAPTAIN ACCESS
              </span>

              <h2>
                Welcome back,
                <span> {user?.name}</span>
              </h2>

              <p>
                You have {todayClasses.length} class
                {todayClasses.length === 1 ? '' : 'es'} scheduled today and{' '}
                {data.pendingRequests ?? 0} request
                {data.pendingRequests === 1 ? '' : 's'} waiting for approval.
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
                  <h2>Today's Schedule</h2>
                  <p>Your upcoming training sessions</p>
                </div>

                <span className="panel-count">
                  {todayClasses.length} Classes
                </span>
              </div>

              <div className="schedule-list">
                {todayClasses.length === 0 && (
                  <LoadingState text="No classes scheduled today." />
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
                          {item.time}
                        </span>

                        <span>
                          <Users size={13} />
                          {item.members} Members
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
                View Full Schedule
                <ArrowUpRight size={15} />
              </button>
            </section>

            
            <section className="captain-panel tips-panel">
              <div className="panel-heading">
                <div>
                  <h2>Captain Tips</h2>
                  <p>Stay on top of your performance</p>
                </div>
              </div>

              <div className="tip-card lime-tip">
                <div className="tip-title">
                  <Activity size={17} />
                  <strong>Stay Consistent</strong>
                </div>

                <p>
                  Keep your training schedule updated to help
                  members stay organized.
                </p>
              </div>

              <div className="tip-card blue-tip">
                <div className="tip-title">
                  <Target size={17} />
                  <strong>Track Attendance</strong>
                </div>

                <p>
                  Remember to record attendance after every
                  completed session.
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