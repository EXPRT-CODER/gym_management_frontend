import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { getHomeRoute, getStoredToken, getStoredUser } from '@/lib/auth'

// Auth
import { AuthLayout } from '@/components/auth/auth-layout'
import { LoginPage } from '@/components/auth/login-page'
import { SignupPage } from '@/components/auth/signup-page'
import { ForgotPasswordPage } from '@/components/auth/forgot-password-page'

// Admin
import { AdminLayout } from '@/components/admin/admin-layout'
import { AdminHome } from '@/components/admin/admin-home'
import { AdminClients } from '@/components/admin/admin-clients'
import { AdminProfile } from '@/components/admin/admin-profile'
import { AdminTeam } from '@/components/admin/admin-team'

// User
import { UserLayout } from '@/components/user/user-layout'
import { UserHome } from '@/components/user/user-home'
import { UserProfile } from '@/components/user/user-profile'

function GuestRoute({ children }) {
  const token = getStoredToken()
  const user = getStoredUser()

  if (token && user) {
    return <Navigate to={getHomeRoute(user.role)} replace />
  }

  return children
}

function ProtectedRoute({ allowedRoles, children }) {
  const token = getStoredToken()
  const user = getStoredUser()

  if (!token || !user) {
    return <Navigate to="/login" replace />
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to={getHomeRoute(user.role)} replace />
  }

  return children
}

export default function App() {
  return (
    <div className="dark bg-black font-sans antialiased min-h-screen text-white">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />

          <Route
            element={
              <GuestRoute>
                <AuthLayout />
              </GuestRoute>
            }
          >
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          </Route>

          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['superadmin', 'owner', 'admin']}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/admin/home" replace />} />
            <Route path="home" element={<AdminHome />} />
            <Route path="clients" element={<AdminClients />} />
            <Route path="team" element={<AdminTeam />} />
            <Route path="profile" element={<AdminProfile />} />
          </Route>

          <Route
            path="/user"
            element={
              <ProtectedRoute allowedRoles={['user']}>
                <UserLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/user/home" replace />} />
            <Route path="home" element={<UserHome />} />
            <Route path="profile" element={<UserProfile />} />
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </div>
  )
}
