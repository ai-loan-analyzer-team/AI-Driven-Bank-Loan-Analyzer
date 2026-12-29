
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  User,
  Users,
  FileText,
  CalendarDays,
  IndianRupee,
  AlertCircle,
} from 'lucide-react'

import { getApplicationById } from '../services/api'
import {
  PageHeader,
  Card,
  StatusBadge,
  Button,
} from '../components/PortalUI'

import './ApplicationDetails.css'

const loanTypes = {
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

function formatDate(value) {
  if (!value) return 'Not available'

  return new Date(value).toLocaleDateString('en-PK', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function formatAmount(value) {
  if (value === null || value === undefined) return 'Not provided'

  return `PKR ${Number(value).toLocaleString('en-PK')}`
}

function Detail({ label, value }) {
  return (
    <div className="application-detail-item">
      <span>{label}</span>
      <strong>
        {value !== null && value !== undefined && value !== ''
          ? value
          : 'Not provided'}
      </strong>
    </div>
  )
}

function ApplicationDetails() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [application, setApplication] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadApplication() {
      try {
        setLoading(true)
        setError('')

        const result = await getApplicationById(id)

        if (active) {
          setApplication(result)
        }
      } catch (err) {
        if (active) {
          setError(
            err.message || 'Unable to load application details.'
          )
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadApplication()

    return () => {
      active = false
    }
  }, [id])

  if (loading) {
    return (
      <div className="application-details-page">
        <p className="application-details-message">
          Loading application details...
        </p>
      </div>
    )
  }

  if (error || !application) {
    return (
      <div className="application-details-page">
        <PageHeader
          eyebrow="LOAN OFFICER WORKSPACE"
          title="Application Details"
          description="View complete application information."
        />

        <Card>
          <div className="application-details-error">
            <AlertCircle size={22} />
            <p>{error || 'Application not found.'}</p>
          </div>

          <Button variant="secondary" onClick={() => navigate('/loan-officer/applications')}>
            <ArrowLeft size={16} />
            Back to Applications
          </Button>
        </Card>
      </div>
    )
  }

  const status =
    statusLabels[application.application_status] ||
    application.application_status

  return (
    <div className="application-details-page">
      <PageHeader
        eyebrow="LOAN OFFICER WORKSPACE"
        title="Application Details"
        description="Review complete applicant, guarantor and loan information."
        action={
          <Button
            variant="secondary"
            onClick={() => navigate('/loan-officer/applications')}
          >
            <ArrowLeft size={16} />
            Back to Applications
          </Button>
        }
      />

      <Card
        title="Application Overview"
        description="Application identification and current progress."
      >
        <div className="application-overview-grid">
          <Detail
            label="Application Number"
            value={application.application_number}
          />
          <Detail
            label="Application Status"
            value={<StatusBadge status={status} />}
          />
          <Detail
            label="Current Stage"
            value={application.current_stage?.replaceAll('_', ' ')}
          />
          <Detail
            label="Created Date"
            value={formatDate(application.created_at)}
          />
          <Detail
            label="Submitted Date"
            value={formatDate(application.submitted_at)}
          />
          <Detail
            label="Last Updated"
            value={formatDate(application.updated_at)}
          />
        </div>
      </Card>

      <Card
        title="Applicant Information"
        description="Personal and employment details of the loan applicant."
      >
        <div className="application-section-heading">
          <User size={19} />
          <span>Personal Information</span>
        </div>

        <div className="application-detail-grid">
          <Detail label="Full Name" value={application.applicant_full_name} />
          <Detail label="CNIC" value={application.applicant_cnic} />
          <Detail label="Date of Birth" value={formatDate(application.applicant_date_of_birth)} />
          <Detail label="Email" value={application.applicant_email} />
          <Detail label="Phone" value={application.applicant_phone} />
          <Detail label="Address" value={application.applicant_address} />
        </div>

        <div className="application-section-heading">
          <FileText size={19} />
          <span>Employment & Financial Information</span>
        </div>

        <div className="application-detail-grid">
          <Detail label="Employment Status" value={application.applicant_employment_status} />
          <Detail label="Occupation" value={application.applicant_occupation} />
          <Detail label="Employer Name" value={application.applicant_employer_name} />
          <Detail label="Designation" value={application.applicant_designation} />
          <Detail label="Monthly Income" value={formatAmount(application.applicant_monthly_income)} />
          <Detail label="Existing Loan Details" value={application.applicant_existing_loan_details} />
          <Detail label="Monthly Installments" value={formatAmount(application.applicant_monthly_installments)} />
        </div>
      </Card>

      <Card
        title="Guarantor Information"
        description="Personal and financial details of the loan guarantor."
      >
        <div className="application-section-heading">
          <Users size={19} />
          <span>Personal Information</span>
        </div>

        <div className="application-detail-grid">
          <Detail label="Full Name" value={application.guarantor_full_name} />
          <Detail label="CNIC" value={application.guarantor_cnic} />
          <Detail label="Date of Birth" value={formatDate(application.guarantor_date_of_birth)} />
          <Detail label="Email" value={application.guarantor_email} />
          <Detail label="Phone" value={application.guarantor_phone} />
          <Detail label="Address" value={application.guarantor_address} />
        </div>

        <div className="application-section-heading">
          <FileText size={19} />
          <span>Employment & Financial Information</span>
        </div>

        <div className="application-detail-grid">
          <Detail label="Employment Type" value={application.guarantor_employment_type} />
          <Detail label="Employer Name" value={application.guarantor_employer_name} />
          <Detail label="Designation" value={application.guarantor_designation} />
          <Detail label="Monthly Income" value={formatAmount(application.guarantor_monthly_income)} />
          <Detail label="Existing Loan Details" value={application.guarantor_existing_loan_details} />
          <Detail label="Monthly Installments" value={formatAmount(application.guarantor_monthly_installments)} />
        </div>
      </Card>

      <Card
        title="Loan Information"
        description="Requested financing details and loan purpose."
      >
        <div className="application-section-heading">
          <IndianRupee size={19} />
          <span>Loan Details</span>
        </div>

        <div className="application-detail-grid">
          <Detail
            label="Loan Type"
            value={loanTypes[application.loan_type] || application.loan_type}
          />
          <Detail
            label="Requested Amount"
            value={formatAmount(application.requested_amount)}
          />
          <Detail
            label="Loan Tenure"
            value={`${application.loan_term_months} months`}
          />
          <Detail
            label="Loan Purpose"
            value={application.loan_purpose}
          />
        </div>
      </Card>

      <div className="application-details-footer">
        <CalendarDays size={16} />
        <span>
          Application details are retrieved from the bank loan analyzer database.
        </span>
      </div>
    </div>
  )
}

export default ApplicationDetails
