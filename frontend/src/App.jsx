
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import LoginPage from './pages/LoginPage'
import AdminLayout from './components/AdminLayout'
import StaffManagement from './pages/StaffManagement'
import StaffForm from './pages/StaffForm'
import './App.css'
import AuditRecords from './pages/AuditRecords'

function ProtectedRoute({ children }) {
  const { token } = useAuth()

  if (!token) {
    return <Navigate to="/" replace />
  }

  return children
}

function DashboardPlaceholder() {
  return (
    <div>
      <h1>Administrator Dashboard</h1>
      <p>Dashboard overview will be connected here.</p>
    </div>
  )
}

function App() {
  const { token } = useAuth()

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={token ? <Navigate to="/dashboard" replace /> : <LoginPage />}
        />

        <Route
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<DashboardPlaceholder />} />
          <Route path="/staff" element={<StaffManagement />} />
          <Route path="/staff/new" element={<StaffForm />} />
          <Route path="/staff/:id/edit" element={<StaffForm />} />
          <Route path="/audit" element={<AuditRecords />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
