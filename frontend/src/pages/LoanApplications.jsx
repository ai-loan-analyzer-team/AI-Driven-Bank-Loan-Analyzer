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

const loanTypeLabels = {
  home_purchase: 'Home Purchase',
  house_construction: 'House Construction',
  car: 'Car Loan',
  personal: 'Personal Loan',
  startup_business: 'Startup Business Loan',
}

const statusLabels = {
  draft: 'Draft',
  submitted: 'Submitted',
  under_review: 'Under Review',
  approved: 'Approved',
  rejected: 'Rejected',
  withdrawn: 'Withdrawn',
}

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
  const [loanType, setLoanType] = useState('All Loan Types')
  const [status, setStatus] = useState('All Statuses')
  const [sortOrder, setSortOrder] = useState('newest')

  useEffect(() => {
    let active = true

    async function loadApplications() {
      try {
        const result = await getApplications()

        if (active) {
          setApplications(result.map(mapApplication))
          setError('')
        }
      } catch (error) {
        if (active) {
          setError(
            error.message || 'Unable to load applications. Please refresh the page.'
          )
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadApplications()

    return () => {
      active = false
    }
  }, [])

  const filteredApplications = useMemo(() => {
    const query = search.trim().toLowerCase()

    return applications
      .filter((application) => {
        const name = application.applicant?.fullName || ''
        const cnic = application.applicant?.cnic || ''
        const id = application.id || ''

        const matchesSearch =
          !query ||
          id.toLowerCase().includes(query) ||
          name.toLowerCase().includes(query) ||
          cnic.toLowerCase().includes(query)

        const matchesLoanType =
          loanType === 'All Loan Types' ||
          application.loanType === loanType

        const matchesStatus =
          status === 'All Statuses' ||
          application.status === status

        return matchesSearch && matchesLoanType && matchesStatus
      })
      .sort((a, b) => {
        const dateA = new Date(a.submittedOn || a.createdAt || 0).getTime()
        const dateB = new Date(b.submittedOn || b.createdAt || 0).getTime()

        return sortOrder === 'newest' ? dateB - dateA : dateA - dateB
      })
  }, [applications, search, loanType, status, sortOrder])

  const totalApplications = applications.length

  const pendingApplications = applications.filter((application) =>
    ['Draft', 'Submitted', 'Documents Pending', 'Pending'].includes(application.status)
  ).length

  const underReviewApplications = applications.filter(
    (application) => application.status === 'Under Review'
  ).length

  function clearFilters() {
    setSearch('')
    setLoanType('All Loan Types')
    setStatus('All Statuses')
    setSortOrder('newest')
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
                <option>All Loan Types</option>
                <option>Home Purchase</option>
                <option>House Construction</option>
                <option>Car Loan</option>
                <option>Personal Loan</option>
                <option>Startup Business Loan</option>
              </select>
            </div>

            <div className="loan-filter-control">
              <label htmlFor="application-status-filter">Status</label>
              <select
                id="application-status-filter"
                value={status}
                onChange={(event) => setStatus(event.target.value)}
              >
                <option>All Statuses</option>
                <option>Draft</option>
                <option>Submitted</option>
                <option>Documents Pending</option>
                <option>Under Review</option>
                <option>Assessed</option>
                <option>Decided</option>
                <option>Approved</option>
                <option>Rejected</option>
                <option>Withdrawn</option>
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
            Showing <strong>{filteredApplications.length}</strong> of{' '}
            <strong>{totalApplications}</strong> applications
          </span>

          <button type="button" onClick={clearFilters}>
            Clear filters
          </button>
        </div>

        {error ? (
          <div className="loan-table-message loan-table-error">{error}</div>
        ) : loading ? (
          <div className="loan-table-message">Loading applications...</div>
        ) : filteredApplications.length === 0 ? (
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
                {filteredApplications.map((application) => (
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
            {filteredApplications.length}{' '}
            {filteredApplications.length === 1
              ? 'application displayed'
              : 'applications displayed'}
          </span>
          <span>All available records are shown</span>
        </div>
      </Card>
    </div>
  )
}

export default LoanApplications