
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './AdminLayout.css'

function BankLogo() {
  return (
    <div className="admin-bank-logo">
      <svg viewBox="0 0 40 40" aria-hidden="true">
        <path d="M5 14 L20 5 L35 14" fill="none" stroke="white" strokeWidth="2" />
        <path d="M8 16 H32" stroke="#A89BFF" strokeWidth="2" />
        <path d="M11 17 V30 M20 17 V30 M29 17 V30" stroke="#2EC4B6" strokeWidth="3" />
        <path d="M7 32 H33" stroke="white" strokeWidth="2.5" />
      </svg>
    </div>
  )
}

function AdminLayout() {
  const { logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    try {
      await logout()
    } finally {
      navigate('/')
    }
  }

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <BankLogo />
          <div>
            <strong>AI-Driven Bank</strong>
            <strong>Loan Analyzer</strong>
          </div>
        </div>

        <div className="sidebar-divider" />

        <p className="sidebar-label">MAIN MENU</p>

        <nav className="admin-navigation">
          <NavLink to="/dashboard" className="admin-nav-link">
            <span className="nav-icon">▦</span>
            Dashboard
          </NavLink>

          <NavLink to="/staff" className="admin-nav-link">
            <span className="nav-icon">♙</span>
            Staff Management
          </NavLink>

          <NavLink to="/audit" className="admin-nav-link">
            <span className="nav-icon">▤</span>
            Audit Records
          </NavLink>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-footer-line" />
          <p>Intelligent Assessment.</p>
          <p>Informed Decisions.</p>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-header">
          <h2>Administrator Portal</h2>

          <div className="admin-header-right">
            <div className="admin-avatar">AD</div>
            <span className="admin-name">Administrator</span>

            <button className="admin-logout" onClick={handleLogout}>
              Logout <span>↗</span>
            </button>
          </div>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AdminLayout
