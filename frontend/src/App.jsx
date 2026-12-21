
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import LoginPage from './pages/LoginPage'
import AdminLayout from './components/AdminLayout'
import StaffManagement from './pages/StaffManagement'
import StaffForm from './pages/StaffForm'
import AuditRecords from './pages/AuditRecords'
import './App.css'

function ProtectedRoute({ children, permission }) {
  const { token, permissions, permissionsLoaded } = useAuth()

  if (!token) {
    return <Navigate to="/" replace />
  }

  if (!permissionsLoaded) {
    return <p>Loading permissions...</p>
  }

  if (permission && !permissions.includes(permission)) {
    return <Navigate to="/unauthorized" replace />
  }

  return children
}

function DashboardPlaceholder() {
  return (
    <div>
      <h1>Dashboard</h1>
      <p>Dashboard overview will be connected here.</p>
    </div>
  )
}

function App() {
  const { token, permissions, permissionsLoaded } = useAuth()

  const defaultRoute = permissions.includes('view_loan_applications')
    ? '/dashboard'
    : permissions.includes('manage_staff')
      ? '/staff'
      : permissions.includes('view_reports')
        ? '/audit'
        : '/unauthorized'

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            token
              ? permissionsLoaded
                ? <Navigate to={defaultRoute} replace />
                : <p>Loading permissions...</p>
              : <LoginPage />
          }
        />

        <Route
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute permission="view_loan_applications">
                <DashboardPlaceholder />
              </ProtectedRoute>
            }
          />

          <Route
            path="/staff"
            element={
              <ProtectedRoute permission="manage_staff">
                <StaffManagement />
              </ProtectedRoute>
            }
          />

          <Route
            path="/staff/new"
            element={
              <ProtectedRoute permission="manage_staff">
                <StaffForm />
              </ProtectedRoute>
            }
          />

          <Route
            path="/staff/:id/edit"
            element={
              <ProtectedRoute permission="manage_staff">
                <StaffForm />
              </ProtectedRoute>
            }
          />

          <Route
            path="/audit"
            element={
              <ProtectedRoute permission="view_reports">
                <AuditRecords />
              </ProtectedRoute>
            }
          />
        </Route>

        <Route
          path="/unauthorized"
          element={<h1>You do not have permission to access this page.</h1>}
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
