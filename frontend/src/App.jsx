import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import { AuthProvider, useAuth } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import { HOME_BY_ROLE, ROLES } from './utils/roles'

import AdminLayout from './layouts/AdminLayout'
import CaptainLayout from './layouts/CaptainLayout'

import Login from './pages/Login/Login'

import PlansPage from './pages/Admin/Plans/Plans'
import Dashboard from './pages/Admin/Dashboard/Dashboard'
import UsersPage from './pages/Admin/Users/Users'
import SubscriptionsPage from './pages/Admin/Subscriptions/Subscriptions'
import ClassesPage from './pages/Admin/Classes/Classes'
import BookingsPage from './pages/Admin/Bookings/Bookings'
import CaptainsPage from './pages/Admin/Captains/Captains'
import Profile from './pages/Admin/Profile/Profile'

import CaptainProfile from './pages/Captain/Profile/Profile'
import MyClasses from './pages/Captain/MyClasses/MyClasses'
import ClassRequests from './pages/Captain/ClassRequests/ClassRequests'
import CaptainDashboard from './pages/Captain/Dashboard/Dashboard'
import Attendance from './pages/Captain/Attendance/Attendance'


function RootRedirect() {
  const { isAuthenticated, role } = useAuth()

  if (!isAuthenticated) return <Navigate to="/login" replace />
  return <Navigate to={HOME_BY_ROLE[role]} replace />
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />

          
          <Route element={<ProtectedRoute allowedRole={ROLES.ADMIN} />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="users" element={<UsersPage />} />
              <Route path="plans" element={<PlansPage />} />
              <Route path="subscriptions" element={<SubscriptionsPage />} />
              <Route path="classes" element={<ClassesPage />} />
              <Route path="bookings" element={<BookingsPage />} />
              <Route path="captains" element={<CaptainsPage />} />
              <Route path="profile" element={<Profile />} />
            </Route>
          </Route>

         
          <Route element={<ProtectedRoute allowedRole={ROLES.CAPTAIN} />}>
            <Route path="/captain" element={<CaptainLayout />}>
              <Route index element={<CaptainDashboard />} />
              <Route path="classes" element={<MyClasses />} />
              <Route path="requests" element={<ClassRequests />} />
              <Route path="attendance" element={<Attendance />} />
              <Route path="profile" element={<CaptainProfile />} />
            </Route>
          </Route>

          <Route path="*" element={<RootRedirect />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App