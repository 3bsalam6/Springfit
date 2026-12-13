import {
  Users,
  UserCheck,
  CreditCard,
  CalendarCheck,
  TrendingUp,
} from 'lucide-react'

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

import './Dashboard.css'

const stats = [
  { title: 'Total Members', value: '1,250', change: '+12.5%', icon: Users, color: 'orange' },
  { title: 'Active Members', value: '980', change: '+8.2%', icon: UserCheck, color: 'green' },
  { title: 'Active Subscriptions', value: '850', change: '+5.4%', icon: CreditCard, color: 'blue' },
  { title: "Today's Bookings", value: '124', change: '+10.1%', icon: CalendarCheck, color: 'pink' },
]

const chartData = [
  { month: 'Jan', members: 400 },
  { month: 'Feb', members: 550 },
  { month: 'Mar', members: 480 },
  { month: 'Apr', members: 700 },
  { month: 'May', members: 650 },
  { month: 'Jun', members: 850 },
  { month: 'Jul', members: 980 },
]



function Dashboard() {
  return (
    <div className="dashboard">

      <div className="dashboard-heading">
        <div>
          <h1>Dashboard</h1>
          <p>Here's an overview of your gym's performance.</p>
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
            <h3>Membership Overview</h3>
            <p>Member growth over the last 7 months</p>
          </div>
          <span className="chart-label">Last 7 Months</span>
        </div>

        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="memberGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ff650d" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#ff650d" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid stroke="#30323b" strokeDasharray="3 3" />
            <XAxis dataKey="month" stroke="#858894" />
            <YAxis stroke="#858894" />
            <Tooltip
              contentStyle={{
                backgroundColor: '#22252e',
                border: '1px solid #3a3d47',
                borderRadius: '8px',
                color: '#fff',
              }}
            />
            <Area
              type="monotone"
              dataKey="members"
              stroke="#ff650d"
              strokeWidth={3}
              fill="url(#memberGradient)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      
      

    </div>
  )
}

export default Dashboard
