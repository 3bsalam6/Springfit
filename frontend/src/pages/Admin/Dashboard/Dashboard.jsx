import {
  Users,
  CreditCard,
  CalendarCheck,
  Dumbbell
} from 'lucide-react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts'
import { dashboardService } from '../../../services/dashboardService'
import { useFetch } from '../../../hooks/useFetch'
import { LoadingState, ErrorState } from '../../../components/StatusMessage'
import './Dashboard.css'

function Dashboard() {
  const { data, loading, error, reload } = useFetch(
    dashboardService.getAdminDashboard,
    null
  )

  if (loading) return <LoadingState text="Loading dashboard..." />
  if (error) return <ErrorState message={error} onRetry={reload} />
  if (!data) return null

  const stats = [
    { title: 'Total Users', value: data.totalUsers, change: `${data.activeUsers} active`, icon: Users, color: 'orange' },
    { title: 'Active Subscriptions', value: data.activeSubscriptions, change: 'Memberships', icon: CreditCard, color: 'green' },
    { title: 'Scheduled Classes', value: data.scheduledClasses, change: 'Classes', icon: Dumbbell, color: 'blue' },
    { title: 'Confirmed Bookings', value: data.confirmedBookings, change: `${data.totalBookings} total`, icon: CalendarCheck, color: 'pink' }
  ]

  return (
    <div className="dashboard">

      <div className="dashboard-heading">
        <div>
          <h1>Dashboard</h1>
          <p>Live overview from SpringFit microservices.</p>
        </div>
      </div>

      <div className="stats-grid">
        {stats.map((item) => {
          const Icon = item.icon

          return (
            <div className="stat-card" key={item.title}>
              <div className="stat-top">
                <div className={`stat-icon ${item.color}`}>
                  <Icon size={22} />
                </div>
                <span className="stat-change">{item.change}</span>
              </div>

              <h2>{item.value}</h2>
              <p>{item.title}</p>
            </div>
          )
        })}
      </div>

      <div className="dashboard-chart">
        <div className="section-heading">
          <div>
            <h3>Classes Overview</h3>
            <p>Distribution of classes by status</p>
          </div>
          <span className="chart-label">Live Data</span>
        </div>

        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={data.classesByStatus}>
            <CartesianGrid stroke="#30323b" strokeDasharray="3 3" />
            <XAxis dataKey="name" stroke="#858894" />
            <YAxis allowDecimals={false} stroke="#858894" />
            <Tooltip
              contentStyle={{
                backgroundColor: '#22252e',
                border: '1px solid #3a3d47',
                borderRadius: '8px',
                color: '#fff'
              }}
            />
            <Bar dataKey="count" fill="#ff650d" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

    </div>
  )
}

export default Dashboard
