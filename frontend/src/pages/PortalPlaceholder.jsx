
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { FileText, Database } from 'lucide-react'
import { getApplications } from '../services/mockService'
import {
  PageHeader,
  Card,
  StatusBadge,
} from '../components/PortalUI'
import './PortalPlaceholder.css'

function PortalPlaceholder({ title, description }) {
  const { applicationId } = useParams()
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    async function loadApplications() {
      try {
        const result = await getApplications()

        if (active) {
          setApplications(result)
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
    }
  }, [])

  const selectedApplication = applicationId
    ? applications.find((item) => item.id === applicationId)
    : applications[0]

  return (
    <div className="portal-placeholder-page">
      <PageHeader
        eyebrow="LOAN OFFICER WORKSPACE"
        title={title}
        description={description}
      />

      <Card
        title="Portal workspace"
        description="The screen structure and navigation are ready."
      >
        <div className="portal-placeholder-content">
          <div className="portal-placeholder-icon">
            <FileText size={24} />
          </div>

          <div>
            <h3>{title}</h3>
            <p>
              This screen will be implemented in its assigned development
              phase. Your existing application data will be used throughout
              the workflow.
            </p>
          </div>
        </div>
      </Card>

      <Card
        title="Selected Application"
        description="Application data loaded from the shared mock service."
      >
        {loading ? (
          <p className="portal-placeholder-muted">Loading application...</p>
        ) : selectedApplication ? (
          <div className="portal-placeholder-details">
            <div>
              <span>Application ID</span>
              <strong>{selectedApplication.id}</strong>
            </div>

            <div>
              <span>Applicant</span>
              <strong>{selectedApplication.applicant.fullName}</strong>
            </div>

            <div>
              <span>Loan Type</span>
              <strong>{selectedApplication.loanType}</strong>
            </div>

            <div>
              <span>Requested Amount</span>
              <strong>
                PKR{' '}
                {Number(
                  selectedApplication.requestedAmount
                ).toLocaleString('en-PK')}
              </strong>
            </div>

            <div>
              <span>Tenure</span>
              <strong>
                {selectedApplication.tenureMonths / 12} years
              </strong>
            </div>

            <div>
              <span>Current Status</span>
              <StatusBadge status={selectedApplication.status} />
            </div>
          </div>
        ) : (
          <p className="portal-placeholder-muted">
            No application was found.
          </p>
        )}
      </Card>

      <div className="portal-data-source-note">
        <Database size={16} />
        <span>
          Mock data is stored locally in your browser. No real AI analysis
          or external verification is performed.
        </span>
      </div>

      {applications.length > 0 && (
        <p className="portal-placeholder-muted">
          {applications.length} application currently available in the
          mock service.
        </p>
      )}
    </div>
  )
}

export default PortalPlaceholder
