
import {
  ArrowLeft,
  ArrowRight,
  Check,
  FileText,
} from 'lucide-react'
import './PortalUI.css'

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
}) {
  return (
    <div className="portal-page-header">
      <div>
        {eyebrow && <div className="portal-eyebrow">{eyebrow}</div>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>

      {action && <div className="portal-page-header-action">{action}</div>}
    </div>
  )
}

export function Card({ title, description, action, children, className = '' }) {
  return (
    <section className={`portal-card ${className}`}>
      {(title || description || action) && (
        <div className="portal-card-header">
          <div>
            {title && <h2>{title}</h2>}
            {description && <p>{description}</p>}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}

      {children}
    </section>
  )
}

export function Button({
  children,
  variant = 'primary',
  disabled = false,
  onClick,
  type = 'button',
}) {
  return (
    <button
      type={type}
      className={`portal-button portal-button-${variant}`}
      disabled={disabled}
      onClick={onClick}
    >
      {children}
    </button>
  )
}

export function StatusBadge({ status }) {
  const normalized = (status || 'Pending').toLowerCase()

  let tone = 'neutral'

  if (
    ['approved', 'completed', 'verified', 'uploaded', 'low'].includes(
      normalized
    )
  ) {
    tone = 'success'
  } else if (
    ['under review', 'moderate', 'in progress', 'pending review'].includes(
      normalized
    )
  ) {
    tone = 'warning'
  } else if (
    ['rejected', 'high', 'mismatch', 'failed'].includes(normalized)
  ) {
    tone = 'danger'
  }

  return (
    <span className={`portal-status portal-status-${tone}`}>
      <span className="portal-status-dot" />
      {status || 'Pending'}
    </span>
  )
}

export function StatCard({ label, value, note, icon: Icon }) {
  return (
    <div className="portal-stat-card">
      <div className="portal-stat-top">
        <span>{label}</span>
        {Icon && (
          <span className="portal-stat-icon">
            <Icon size={18} />
          </span>
        )}
      </div>
      <strong>{value}</strong>
      {note && <p>{note}</p>}
    </div>
  )
}

export function ApplicationSummaryBar({ application }) {
  if (!application) return null

  return (
    <div className="portal-application-summary">
      <div>
        <span>Application ID</span>
        <strong>{application.id}</strong>
      </div>
      <div>
        <span>Applicant</span>
        <strong>{application.applicant.fullName}</strong>
      </div>
      <div>
        <span>Loan Type</span>
        <strong>{application.loanType}</strong>
      </div>
      <div>
        <span>Requested Amount</span>
        <strong>
          PKR {Number(application.requestedAmount).toLocaleString('en-PK')}
        </strong>
      </div>
      <div>
        <span>Status</span>
        <StatusBadge status={application.status} />
      </div>
    </div>
  )
}

export function ProgressStepper({ steps, currentStep }) {
  return (
    <div className="portal-progress-stepper">
      {steps.map((step, index) => {
        const complete = index < currentStep
        const active = index === currentStep

        return (
          <div
            className={`portal-step ${complete ? 'complete' : ''} ${active ? 'active' : ''}`}
            key={step}
          >
            <div className="portal-step-marker">
              {complete ? <Check size={15} /> : index + 1}
            </div>
            <span>{step}</span>
            {index < steps.length - 1 && (
              <div className="portal-step-line" />
            )}
          </div>
        )
      })}
    </div>
  )
}

export function FileRow({
  name,
  description,
  status = 'Pending',
  onPreview,
}) {
  return (
    <div className="portal-file-row">
      <div className="portal-file-icon">
        <FileText size={19} />
      </div>

      <div className="portal-file-info">
        <strong>{name}</strong>
        {description && <span>{description}</span>}
      </div>

      <StatusBadge status={status} />

      {onPreview && (
        <button
          className="portal-text-button"
          type="button"
          onClick={onPreview}
        >
          Preview
        </button>
      )}
    </div>
  )
}

export function BackButton({ onClick, children = 'Back' }) {
  return (
    <Button variant="secondary" onClick={onClick}>
      <ArrowLeft size={16} />
      {children}
    </Button>
  )
}

export function ContinueButton({ onClick, children = 'Continue' }) {
  return (
    <Button onClick={onClick}>
      {children}
      <ArrowRight size={16} />
    </Button>
  )
}
