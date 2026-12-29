
import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  Landmark,
  ClipboardList,
  Users,
  FileText,
  ChartNoAxesCombined,
  Building2,
  ShieldCheck,
  MessageCircle,
  LogOut,
  ChevronDown,
  Menu,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import './LoanOfficerLayout.css'

const navigation = [
  {
    label: 'Loan Applications',
    path: '/loan-officer/applications',
    icon: ClipboardList,
  },
  {
    label: 'Applicants & Guarantors',
    path: '/loan-officer/applicants-guarantors',
    icon: Users,
  },
  {
    label: 'Documents',
    path: '/loan-officer/documents',
    icon: FileText,
  },
  {
    label: 'Financial Analysis',
    path: '/loan-officer/financial-analysis',
    icon: ChartNoAxesCombined,
  },
  {
    label: 'Property Assessment',
    path: '/loan-officer/property-assessment',
    icon: Building2,
  },
  {
    label: 'Risk Analysis',
    path: '/loan-officer/risk-analysis',
    icon: ShieldCheck,
  },
  {
    label: 'Assessment Reports',
    path: '/loan-officer/assessment-reports',
    icon: ClipboardList,
  },
  {
    label: 'Guidelines Chatbot',
    path: '/loan-officer/guidelines-chatbot',
    icon: MessageCircle,
  },
]

function BankLogo() {
  return (
    <div className="loan-officer-bank-logo">
      <Landmark size={29} strokeWidth={1.8} />
    </div>
  )
}

function LoanOfficerLayout() {
  const { logout } = useAuth()
  const navigate = useNavigate()

  const [accountOpen, setAccountOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  async function handleLogout() {
    try {
      await logout()
    } finally {
      navigate('/')
    }
  }

  return (
    <div className="admin-layout">
      <aside className={`admin-sidebar ${mobileMenuOpen ? 'mobile-open' : ''}`}>
        <div className="admin-brand">
          <BankLogo />

          <div className="admin-brand-name">
            <strong>AI-Driven</strong>
            <strong>Bank Loan Analyzer</strong>
          </div>

          <button
            type="button"
            className="sidebar-close"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation"
          >
            <X size={19} />
          </button>
        </div>

        <div className="sidebar-divider" />

        <p className="sidebar-label">WORKSPACE</p>

        <nav className="admin-navigation">
          {navigation.map((item) => {
            const Icon = item.icon

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `admin-nav-link ${isActive ? 'active' : ''}`
                }
                onClick={() => setMobileMenuOpen(false)}
              >
                <Icon size={18} strokeWidth={1.8} />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-footer">
            <div className="sidebar-footer-line" />
            <p>Intelligent Assessment.</p>
            <p>Informed Decisions.</p>
          </div>

          <button
            type="button"
            className="sidebar-logout"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {mobileMenuOpen && (
        <button
          type="button"
          className="sidebar-overlay"
          aria-label="Close navigation"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <div className="admin-main">
        <header className="admin-header">
          <div className="admin-header-left">
            <button
              type="button"
              className="mobile-menu-button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={21} />
            </button>

            <h2>Loan Officer Portal</h2>
          </div>

          <div className="admin-header-right">
            <div className="account-menu-wrapper">
              <button
                type="button"
                className="account-menu-trigger"
                onClick={() => setAccountOpen((open) => !open)}
                aria-expanded={accountOpen}
              >
                <div className="admin-avatar">LO</div>

                <div className="account-menu-text">
                  <strong>Loan Officer</strong>
                  <span>Staff Account</span>
                </div>

                <ChevronDown size={16} />
              </button>

              {accountOpen && (
                <div className="account-dropdown">
                  <div className="account-dropdown-info">
                    <strong>Loan Officer</strong>
                    <span>Staff Account</span>
                  </div>

                  <button type="button" onClick={handleLogout}>
                    <LogOut size={15} />
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default LoanOfficerLayout
