
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext'

import LoginPage from './pages/LoginPage'

import AdminLayout from './components/AdminLayout'
import LoanOfficerLayout from './components/LoanOfficerLayout'

import StaffManagement from './pages/StaffManagement'
import CreateStaff from './pages/CreateStaff'
import StaffForm from './pages/StaffForm'
import AuditRecords from './pages/AuditRecords'

import PortalPlaceholder from './pages/PortalPlaceholder'
import LoanApplications from './pages/LoanApplications'
import ApplicationForm from './pages/ApplicationForm'

import './App.css'
import ApplicationDetails from './pages/ApplicationDetails'
function ProtectedRoute({ children, role, permission }) {
  const { token, permissions, permissionsLoaded } = useAuth()

  if (!token) {
    return <Navigate to="/" replace />
  }

  if (!permissionsLoaded) {
    return <p>Loading permissions...</p>
  }

  const isAdministrator = permissions.includes('manage_staff')

  const isLoanOfficer =
    permissions.includes('view_loan_applications') && !isAdministrator

  if (role === 'admin' && !isAdministrator) {
    return <Navigate to="/unauthorized" replace />
  }

  if (role === 'loan-officer' && !isLoanOfficer) {
    return <Navigate to="/unauthorized" replace />
  }

  if (permission && !permissions.includes(permission)) {
    return <Navigate to="/unauthorized" replace />
  }

  return children
}

function App() {
  const { token, permissions, permissionsLoaded } = useAuth()

  // Administrator must be checked first because both roles
  // can have view_loan_applications permission.
  const defaultRoute = permissions.includes('manage_staff')
    ? '/staff'
    : permissions.includes('view_loan_applications')
      ? '/loan-officer/applications'
      : permissions.includes('view_reports')
        ? '/audit'
        : '/unauthorized'

  return (
    <BrowserRouter>
      <Routes>
        {/* Login and default redirect */}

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

        {/* Administrator Portal */}

        <Route
          element={
            <ProtectedRoute role="admin">
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route
            path="/dashboard"
            element={<Navigate to="/staff" replace />}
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
               <CreateStaff />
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

        {/* Loan Officer Portal */}

        <Route
          element={
            <ProtectedRoute role="loan-officer">
              <LoanOfficerLayout />
            </ProtectedRoute>
          }
        >
          <Route
            path="/loan-officer/applications"
            element={
              <ProtectedRoute permission="view_loan_applications">
                <LoanApplications />
              </ProtectedRoute>
            }
          />

          <Route
            path="/loan-officer/applications/new"
            element={
              <ProtectedRoute permission="view_loan_applications">
                <ApplicationForm />
              </ProtectedRoute>
             }
          />

          <Route
            path="/loan-officer/applications/:id"
            element={
              <ProtectedRoute permission="view_loan_applications">
                <ApplicationDetails />
              </ProtectedRoute>
             }
          />

          <Route
            path="/loan-officer/applicants-guarantors"
            element={
              <PortalPlaceholder
                title="Applicants & Guarantors"
                description="Review applicant and guarantor information."
              />
            }
          />

          <Route
            path="/loan-officer/documents"
            element={
              <PortalPlaceholder
                title="Document Checklist & Upload"
                description="Manage required documents for the selected application."
              />
            }
          />

          <Route
            path="/loan-officer/ocr-review"
            element={
              <PortalPlaceholder
                title="OCR Review"
                description="Review and correct simulated document extraction results."
              />
            }
          />

          <Route
            path="/loan-officer/verification"
            element={
              <PortalPlaceholder
                title="Verification Results"
                description="Review simulated identity and document verification findings."
              />
            }
          />

          <Route
            path="/loan-officer/bank-statement"
            element={
              <PortalPlaceholder
                title="Bank Statement & Transactions"
                description="Review bank statement details and transactions."
              />
            }
          />

          <Route
            path="/loan-officer/financial-analysis"
            element={
              <PortalPlaceholder
                title="Financial Analysis & Income Comparison"
                description="Compare declared income, salary evidence and bank transactions."
              />
            }
          />

          <Route
            path="/loan-officer/property-assessment"
            element={
              <PortalPlaceholder
                title="Property Assessment"
                description="Review declared and estimated property values."
              />
            }
          />

          <Route
            path="/loan-officer/risk-analysis"
            element={
              <PortalPlaceholder
                title="Risk Analysis"
                description="Review simulated risk indicators and anomalies."
              />
            }
          />

          <Route
            path="/loan-officer/assessment-reports"
            element={
              <PortalPlaceholder
                title="Assessment Report"
                description="Review assessment findings and record an officer recommendation."
              />
            }
          />

          <Route
            path="/loan-officer/guidelines-chatbot"
            element={
              <PortalPlaceholder
                title="Guidelines Chatbot"
                description="Explore sample loan policy guidelines."
              />
            }
          />

          {/* Earlier application URLs retained for compatibility */}

          <Route
            path="/loan-applications"
            element={<Navigate to="/loan-officer/applications" replace />}
          />

          <Route
            path="/loan-applications/new"
            element={<Navigate to="/loan-officer/applications/new" replace />}
          />

          <Route
            path="/loan-applications/:id"
            element={<Navigate to="/loan-officer/applications" replace />}
          />

          <Route
            path="/create-application"
            element={<Navigate to="/loan-officer/applications/new" replace />}
          />

          <Route
            path="/applications/new"
            element={<Navigate to="/loan-officer/applications/new" replace />}
          />

          <Route
            path="/applications/:applicationId"
            element={<Navigate to="/loan-officer/applications" replace />}
          />

          {/* Earlier Sprint 2 URLs retained */}

          <Route
            path="/applicants-guarantors"
            element={<Navigate to="/loan-officer/applicants-guarantors" replace />}
          />

          <Route
            path="/documents"
            element={<Navigate to="/loan-officer/documents" replace />}
          />

          <Route
            path="/ocr-review"
            element={<Navigate to="/loan-officer/ocr-review" replace />}
          />

          <Route
            path="/verification"
            element={<Navigate to="/loan-officer/verification" replace />}
          />

          <Route
            path="/bank-statement"
            element={<Navigate to="/loan-officer/bank-statement" replace />}
          />

          <Route
            path="/financial-analysis"
            element={<Navigate to="/loan-officer/financial-analysis" replace />}
          />

          <Route
            path="/property-assessment"
            element={<Navigate to="/loan-officer/property-assessment" replace />}
          />

          <Route
            path="/risk-analysis"
            element={<Navigate to="/loan-officer/risk-analysis" replace />}
          />

          <Route
            path="/assessment-report"
            element={<Navigate to="/loan-officer/assessment-reports" replace />}
          />

          <Route
            path="/guidelines-chatbot"
            element={<Navigate to="/loan-officer/guidelines-chatbot" replace />}
          />
        </Route>

        {/* Unauthorized access */}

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
