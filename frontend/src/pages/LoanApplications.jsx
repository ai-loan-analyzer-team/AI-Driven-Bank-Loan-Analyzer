import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search,
  Plus,
  Eye,
  FileText,
  Users,
  Clock3,
} from 'lucide-react'
import { getApplications } from '../services/api'
import {
  PageHeader,
  Card,
  Button,
  StatusBadge,
  StatCard,
} from '../components/PortalUI'
import './LoanApplications.css'

const LOAN_TYPE_OPTIONS = [
  { value: 'home_purchase', label: 'Home Purchase' },
  { value: 'house_construction', label: 'House Construction' },
  { value: 'car', label: 'Car Loan' },
  { value: 'personal', label: 'Personal Loan' },
  { value: 'startup_business', label: 'Startup Business Loan' },
]

const STATUS_OPTIONS = [
  { value: 'draft', label: 'Draft' },
  { value: 'submitted', label: 'Submitted' },
  { value: 'under_review', label: 'Under Review' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'withdrawn', label: 'Withdrawn' },
]

const loanTypeLabels = Object.fromEntries(
  LOAN_TYPE_OPTIONS.map((option) => [option.value, option.label])
)

const statusLabels = Object.fromEntries(
  STATUS_OPTIONS.map((option) => [option.value, option.label])
)

function formatCurrency(amount) {
  return `PKR ${Number(amount || 0).toLocaleString('en-PK')}`
}

function formatDate(date) {
  if (!date) return '—'

  const parsedDate = new Date(date)

  if (Number.isNaN(parsedDate.getTime())) return '—'

  return parsedDate.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function mapApplication(application) {
  return {
    id: application.application_number,
    databaseId: application.id,

    applicant: {
      fullName: application.applicant_full_name,
      cnic: application.applicant_cnic,
      email: application.applicant_email,
      phone: application.applicant_phone,
      address: application.applicant_address,
    },

    guarantor: {
      fullName: application.guarantor_full_name,
      cnic: application.guarantor_cnic,
      email: application.guarantor_email,
      phone: application.guarantor_phone,
      address: application.guarantor_address,
    },

    loanType: loanTypeLabels[application.loan_type] || application.loan_type,
    requestedAmount: application.requested_amount,
    submittedOn: application.submitted_at,
    createdAt: application.created_at,
    status: statusLabels[application.application_status] || application.application_status,
    currentStage: application.current_stage,
  }
}

function LoanApplications() {
  const navigate = useNavigate()

  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [loanType, setLoanType] = useState('')
  const [status, setStatus] = useState('')
  const [sortOrder, setSortOrder] = useState('newest')
  const [reloadKey, setReloadKey] = useState(0)

  // Debounce search input so typing does not send duplicate API requests.
  useEffect(() => {
    const trimmed = search.trim()

    if (trimmed === debouncedSearch) {
      return undefined
    }

    const timer = setTimeout(() => {
      setDebouncedSearch(trimmed)
    }, 300)

    return () => clearTimeout(timer)
  }, [search, debouncedSearch])

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function loadApplications() {
      setLoading(true)
      setError('')

      try {
        const result = await getApplications(
          {
            search: debouncedSearch,
            loan_type: loanType,
            status,
          },
          { signal: controller.signal }
        )

        if (active) {
          setApplications(Array.isArray(result) ? result.map(mapApplication) : [])
        }
      } catch (err) {
        if (err.name === 'AbortError') {
          return
        }

        if (active) {
          setError(
            err.message || 'Unable to load applications. Please try again.'
          )
          setApplications([])
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadApplications()

    return () => {
      active = false
      controller.abort()
    }
  }, [debouncedSearch, loanType, status, reloadKey])

  const displayedApplications = useMemo(() => {
    return [...applications].sort((a, b) => {
      const dateA = new Date(a.submittedOn || a.createdAt || 0).getTime()
      const dateB = new Date(b.submittedOn || b.createdAt || 0).getTime()

      return sortOrder === 'newest' ? dateB - dateA : dateA - dateB
    })
  }, [applications, sortOrder])

  const hasActiveFilters = Boolean(search.trim() || loanType || status)

  const totalApplications = applications.length

  const pendingApplications = applications.filter((application) =>
    ['Draft', 'Submitted'].includes(application.status)
  ).length

  const underReviewApplications = applications.filter(
    (application) => application.status === 'Under Review'
  ).length

  function clearFilters() {
    setSearch('')
    setDebouncedSearch('')
    setLoanType('')
    setStatus('')
    setSortOrder('newest')
  }

  function retryLoad() {
    setReloadKey((current) => current + 1)
  }

  return (
    <div className="loan-applications-page">
      <PageHeader
        eyebrow="LOAN OFFICER WORKSPACE"
        title="Loan Applications"
        description="View, search and manage loan applications."
        action={
          <Button onClick={() => navigate('/loan-officer/applications/new')}>
            <Plus size={17} />
            Create New Application
          </Button>
        }
      />

      <div className="loan-application-stats">
        <StatCard
          label="Total Applications"
          value={totalApplications}
          note="Applications in the workspace"
          icon={FileText}
        />

        <StatCard
          label="Documents Pending"
          value={pendingApplications}
          note="Awaiting required documents"
          icon={Clock3}
        />

        <StatCard
          label="Under Review"
          value={underReviewApplications}
          note="Currently being reviewed"
          icon={Users}
        />
      </div>

      <Card
        title="All Applications"
        description="Search and filter applications to find the record you need."
        className="loan-applications-card"
      >
        <div className="loan-application-toolbar">
          <div className="loan-search-box">
            <Search size={17} />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by Application ID, applicant name or CNIC"
              aria-label="Search applications"
            />
          </div>

          <div className="loan-filter-group">
            <div className="loan-filter-control">
              <label htmlFor="loan-type-filter">Loan Type</label>
              <select
                id="loan-type-filter"
                value={loanType}
                onChange={(event) => setLoanType(event.target.value)}
              >
                <option value="">All Loan Types</option>
                {LOAN_TYPE_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="loan-filter-control">
              <label htmlFor="application-status-filter">Status</label>
              <select
                id="application-status-filter"
                value={status}
                onChange={(event) => setStatus(event.target.value)}
              >
                <option value="">All Statuses</option>
                {STATUS_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="loan-filter-control">
              <label htmlFor="application-sort">Sort By</label>
              <select
                id="application-sort"
                value={sortOrder}
                onChange={(event) => setSortOrder(event.target.value)}
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>
          </div>
        </div>

        <div className="loan-filter-summary">
          <span>
            Showing <strong>{displayedApplications.length}</strong>{' '}
            {hasActiveFilters ? 'matching ' : ''}
            {displayedApplications.length === 1 ? 'application' : 'applications'}
          </span>

          <button type="button" onClick={clearFilters}>
            Clear filters
          </button>
        </div>

        {loading ? (
          <div className="loan-table-message">Loading applications...</div>
        ) : error ? (
          <div className="loan-table-message loan-table-error" role="alert">
            <p>{error}</p>
            <Button variant="secondary" onClick={retryLoad}>
              Try Again
            </Button>
          </div>
        ) : displayedApplications.length === 0 ? (
          <div className="loan-table-empty">
            <div className="loan-empty-icon">
              <FileText size={25} />
            </div>
            <h3>No applications found</h3>
            <p>
              No applications match your search or selected filters.
            </p>
            <Button variant="secondary" onClick={clearFilters}>
              Clear Filters
            </Button>
          </div>
        ) : (
          <div className="loan-table-scroll">
            <table className="loan-applications-table">
              <thead>
                <tr>
                  <th>APPLICATION ID</th>
                  <th>APPLICANT</th>
                  <th>LOAN TYPE</th>
                  <th>REQUESTED AMOUNT</th>
                  <th>SUBMITTED ON</th>
                  <th>STATUS</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                {displayedApplications.map((application) => (
                  <tr key={application.databaseId}>
                    <td>
                      <button
                        type="button"
                        className="loan-application-id"
                        onClick={() =>
                          navigate(`/loan-officer/applications/${application.databaseId}`)
                        }
                      >
                        {application.id}
                      </button>
                    </td>

                    <td>
                      <div className="loan-applicant-cell">
                        <strong>
                          {application.applicant?.fullName || '—'}
                        </strong>
                        <span>{application.applicant?.cnic || '—'}</span>
                      </div>
                    </td>

                    <td>{application.loanType || '—'}</td>

                    <td className="loan-amount-cell">
                      {formatCurrency(application.requestedAmount)}
                    </td>

                    <td>{formatDate(application.submittedOn)}</td>

                    <td>
                      <StatusBadge status={application.status} />
                    </td>

                    <td>
                      <button
                        type="button"
                        className="loan-view-button"
                        onClick={() =>
                          navigate(`/loan-officer/applications/${application.databaseId}`)
                        }
                        aria-label={`View application ${application.id}`}
                      >
                        <Eye size={15} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="loan-table-footer">
          <span>
            {displayedApplications.length}{' '}
            {displayedApplications.length === 1
              ? 'application displayed'
              : 'applications displayed'}
          </span>
          <span>
            {hasActiveFilters
              ? 'Filtered results from server'
              : 'All available records are shown'}
          </span>
        </div>
      </Card>
    </div>
  )
}

export default LoanApplications