
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createApplication } from '../services/api'
import './ApplicationForm.css'
import {
  House,
  CarFront,
  CircleDollarSign,
  BriefcaseBusiness,
} from 'lucide-react'

const initialFormData = {
  applicant_full_name: '',
  applicant_cnic: '',
  applicant_date_of_birth: '',
  applicant_email: '',
  applicant_phone: '',
  applicant_address: '',
  applicant_employment_status: '',
  applicant_employer_name: '',
  applicant_designation: '',
  applicant_monthly_income: '',
  applicant_existing_loan_details: '',
  applicant_monthly_installments: '',

  guarantor_full_name: '',
  guarantor_cnic: '',
  guarantor_date_of_birth: '',
  guarantor_phone: '',
  guarantor_email: '',
  guarantor_address: '',
  guarantor_employer_name: '',
  guarantor_designation: '',
  guarantor_employment_type: '',
  guarantor_monthly_income: '',
  guarantor_existing_loan_details: '',
  guarantor_monthly_installments: '',

  loan_type: '',
  loan_purpose: '',
  requested_amount: '',
  loan_term_months: '',
}

const employmentOptions = [
  { value: 'Salaried', label: 'Salaried' },
  { value: 'Self-Employed', label: 'Self-Employed' },
  { value: 'Business Owner', label: 'Business Owner' },
  { value: 'Retired', label: 'Retired' },
]

const loanTypes = [
  {
    value: 'home_purchase',
    title: 'Home Purchase',
    description: 'Finance for purchasing a house or property.',
    icon: 'house',
  },
  {
    value: 'house_construction',
    title: 'House Construction',
    description: 'Finance for constructing a new house.',
    icon: 'construction',
  },
  {
    value: 'car',
    title: 'Car Loan',
    description: 'Finance for purchasing a personal vehicle.',
    icon: 'car',
  },
  {
    value: 'personal',
    title: 'Personal Loan',
    description: 'Finance for personal financial needs.',
    icon: 'personal',
  },
  {
    value: 'startup_business',
    title: 'Startup Business Loan',
    description: 'Finance for starting a new business.',
    icon: 'business',
  },
]

function ApplicationForm() {
  const navigate = useNavigate()

  const [step, setStep] = useState(1)
  const [formData, setFormData] = useState(initialFormData)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [createdApplication, setCreatedApplication] = useState(null)

  function handleChange(event) {
    const { name, value } = event.target

    setFormData((current) => ({
      ...current,
      [name]: value,
    }))

    setError('')
    setFieldErrors((current) => ({
      ...current,
      [name]: '',
    }))
  }

  function goToApplications() {
    navigate('/loan-officer/applications')
  }

  function continueToApplicantDetails() {
    if (!formData.loan_type) {
      setError('Please select a loan type before continuing.')
      return
    }

    setError('')
    setStep(2)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function goBackToLoanSelection() {
    setError('')
    setFieldErrors({})
    setStep(1)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function validateDate(value) {
    const match = value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
    if (!match) return false

    const day = Number(match[1])
    const month = Number(match[2])
    const year = Number(match[3])
    const date = new Date(year, month - 1, day)

    return (
      date.getFullYear() === year &&
      date.getMonth() === month - 1 &&
      date.getDate() === day &&
      date < new Date()
    )
  }

  function dateToISO(value) {
    const [day, month, year] = value.split('/')
    return `${year}-${month}-${day}`
  }

  function normalizePhone(value) {
    const phone = value.replace(/[\s-]/g, '')

    if (phone.startsWith('03')) {
      return `+92${phone.substring(1)}`
    }

    if (phone.startsWith('923')) {
      return `+${phone}`
    }

    return phone
  }

  function validateForm() {
    const errors = {}
    const requiredFields = [
      'applicant_full_name',
      'applicant_cnic',
      'applicant_date_of_birth',
      'applicant_email',
      'applicant_phone',
      'applicant_address',
      'applicant_employment_status',
      'applicant_employer_name',
      'applicant_designation',
      'applicant_monthly_income',
      'applicant_monthly_installments',
      'guarantor_full_name',
      'guarantor_cnic',
      'guarantor_date_of_birth',
      'guarantor_email',
      'guarantor_phone',
      'guarantor_address',
      'guarantor_employer_name',
      'guarantor_designation',
      'guarantor_employment_type',
      'guarantor_monthly_income',
      'guarantor_monthly_installments',
    ]

    requiredFields.forEach((name) => {
      if (!String(formData[name] ?? '').trim()) {
        errors[name] = 'This field is required.'
      }
    })

    const cnicFields = [
      ['applicant_cnic', 'Applicant'],
      ['guarantor_cnic', 'Guarantor'],
    ]

    cnicFields.forEach(([name, label]) => {
      const digits = formData[name].replace(/\D/g, '')
      if (digits.length !== 13) {
        errors[name] = `${label} CNIC must contain exactly 13 digits.`
      }
    })

    const dateFields = [
      ['applicant_date_of_birth', 'Applicant'],
      ['guarantor_date_of_birth', 'Guarantor'],
    ]

    dateFields.forEach(([name, label]) => {
      if (formData[name] && !validateDate(formData[name])) {
        errors[name] = `${label} date must be a valid past date in DD/MM/YYYY format.`
      }
    })

    const emailFields = ['applicant_email', 'guarantor_email']
    emailFields.forEach((name) => {
      if (
        formData[name] &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData[name])
      ) {
        errors[name] = 'Please enter a valid email address.'
      }
    })

    const phoneFields = [
      ['applicant_phone', 'Applicant'],
      ['guarantor_phone', 'Guarantor'],
    ]

    phoneFields.forEach(([name, label]) => {
      const phone = normalizePhone(formData[name])
      if (
        formData[name] &&
        !/^(\+923\d{9}|923\d{9}|03\d{9})$/.test(phone)
      ) {
        errors[name] = `${label} phone number must be a valid Pakistani mobile number.`
      }
    })

    const numericFields = [
      ['applicant_monthly_income', 'Applicant monthly income'],
      ['applicant_monthly_installments', 'Applicant monthly instalments'],
      ['guarantor_monthly_income', 'Guarantor monthly income'],
      ['guarantor_monthly_installments', 'Guarantor monthly instalments'],
    ]

    numericFields.forEach(([name, label]) => {
      const value = formData[name]
      if (
        value !== '' &&
        (!Number.isFinite(Number(value)) || Number(value) < 0)
      ) {
        errors[name] = `${label} must be a non-negative number.`
      }
    })

    if (
      !Number.isFinite(Number(formData.requested_amount)) ||
      Number(formData.requested_amount) <= 0
    ) {
      errors.requested_amount = 'Requested loan amount must be greater than zero.'
    }

    if (
      formData.loan_term_months &&
      (
        !Number.isInteger(Number(formData.loan_term_months)) ||
        Number(formData.loan_term_months) <= 0
      )
    ) {
      errors.loan_term_months = 'Please select a valid loan term.'
    }

    if (!formData.loan_purpose.trim()) {
      errors.loan_purpose = 'Loan purpose is required.'
    }

    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (!validateForm()) {
      setError('Please correct the highlighted fields before continuing.')
      return
    }

    const payload = {
      applicant_full_name: formData.applicant_full_name.trim(),
      applicant_cnic: formData.applicant_cnic.replace(/\D/g, ''),
      applicant_date_of_birth: dateToISO(formData.applicant_date_of_birth),
      applicant_email: formData.applicant_email.trim(),
      applicant_phone: normalizePhone(formData.applicant_phone),
      applicant_address: formData.applicant_address.trim(),
      applicant_employment_status: formData.applicant_employment_status,
      applicant_employer_name: formData.applicant_employer_name.trim(),
      applicant_designation: formData.applicant_designation.trim(),
      applicant_monthly_income: Number(formData.applicant_monthly_income),
      applicant_existing_loan_details:
        formData.applicant_existing_loan_details.trim() || null,
      applicant_monthly_installments:
        Number(formData.applicant_monthly_installments),

      loan_type: formData.loan_type,
      loan_purpose: formData.loan_purpose.trim(),
      requested_amount: Number(formData.requested_amount),
      loan_term_months: formData.loan_term_months
        ? Number(formData.loan_term_months)
        : null,

      guarantor: {
        full_name: formData.guarantor_full_name.trim(),
        cnic: formData.guarantor_cnic.replace(/\D/g, ''),
        date_of_birth: dateToISO(formData.guarantor_date_of_birth),
        phone: normalizePhone(formData.guarantor_phone),
        email: formData.guarantor_email.trim(),
        address: formData.guarantor_address.trim(),
        employer_name: formData.guarantor_employer_name.trim(),
        designation: formData.guarantor_designation.trim(),
        employment_type: formData.guarantor_employment_type,
        monthly_income: Number(formData.guarantor_monthly_income),
        existing_loan_details:
          formData.guarantor_existing_loan_details.trim() || null,
        monthly_installments:
          Number(formData.guarantor_monthly_installments),
      },
    }

    try {
      setSaving(true)
      const result = await createApplication(payload)
      setCreatedApplication(result)
    } catch (err) {
      setError(err.message || 'Unable to create the loan application.')
    } finally {
      setSaving(false)
    }
  }

  function handleCreateAnother() {
    setFormData(initialFormData)
    setCreatedApplication(null)
    setError('')
    setFieldErrors({})
    setStep(1)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function renderField({
    label,
    name,
    type = 'text',
    placeholder = '',
    required = false,
    fullWidth = false,
    min,
    inputStep,
    options,
    textarea = false,
  }) {
    return (
      <div className={`application-field ${fullWidth ? 'full-width' : ''}`}>
        <label htmlFor={name}>
          {label} {required && <span>*</span>}
        </label>

        {options ? (
          <select
            id={name}
            name={name}
            value={formData[name]}
            onChange={handleChange}
            required={required}
          >
            <option value="">{placeholder || `Select ${label}`}</option>
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        ) : textarea ? (
          <textarea
            id={name}
            name={name}
            value={formData[name]}
            onChange={handleChange}
            placeholder={placeholder}
            required={required}
            rows={3}
          />
        ) : (
          <input
            id={name}
            name={name}
            type={type}
            value={formData[name]}
            onChange={handleChange}
            placeholder={placeholder}
            required={required}
            min={min}
            step={inputStep}
          />
        )}

        {fieldErrors[name] && (
          <small
            className="application-field-error"
            style={{ color: '#d93025', display: 'block', marginTop: '5px' }}
          >
            {fieldErrors[name]}
          </small>
        )}
      </div>
    )
  }

  if (createdApplication) {
    return (
      <div className="application-form-page">
        <div className="application-success-card">
          <div className="success-icon">✓</div>
          <h1>Application Created Successfully!</h1>
          <p>
            The loan application and guarantor information have been
            saved successfully.
          </p>

          <div className="application-number-box">
            <span>Application Number</span>
            <strong>{createdApplication.application_number}</strong>
          </div>

          <p className="success-status">
            Status: {createdApplication.application_status}
          </p>

          <div className="success-actions">
            <button
              type="button"
              className="application-secondary-button"
              onClick={handleCreateAnother}
            >
              Create Another Application
            </button>
            <button
              type="button"
              className="application-primary-button"
              onClick={goToApplications}
            >
              Back to Applications
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="application-form-page">
      <div className="application-form-heading">
        <div>
          <h1>Create New Application</h1>
          <p>Complete the following steps to create a loan application.</p>
        </div>

        <button
          type="button"
          className="application-back-button"
          onClick={goToApplications}
        >
          Back to Applications
        </button>
      </div>

      <div className="application-step-indicator">
        <div className={`application-step ${step === 1 ? 'active' : 'completed'}`}>
          <span>1</span>
          <div>
            <strong>Select Loan Type</strong>
            <small>Choose your loan category</small>
          </div>
        </div>

        <div className={`application-step ${step === 2 ? 'active' : ''}`}>
          <span>2</span>
          <div>
            <strong>Applicant Details</strong>
            <small>Enter applicant and guarantor details</small>
          </div>
        </div>
      </div>

      {error && (
        <div className="application-error-message" role="alert">
          {error}
        </div>
      )}

      {step === 1 ? (
        <section className="loan-selection-card">
          <div className="application-section-heading">
            <div>
              <h2>Select Loan Type</h2>
              <p>Choose the type of loan for this application.</p>
            </div>
          </div>

          <div className="loan-type-grid">
            {loanTypes.map((loan) => (
              <button
                type="button"
                key={loan.value}
                className={`loan-type-option ${
                  formData.loan_type === loan.value ? 'selected' : ''
                }`}
                onClick={() => {
                  setFormData((current) => ({
                    ...current,
                    loan_type: loan.value,
                  }))
                  setError('')
                }}
              >
                <span className="loan-type-icon">
                  {loan.icon === 'house' && (
                    <House size={22} strokeWidth={1.8} />
                  )}
                  {loan.icon === 'construction' && (
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M4 21V9l8-6 8 6v12" />
                      <path d="M2 21h20" />
                      <path d="M9 21v-7h6v7" />
                      <path d="M9 10h.01M15 10h.01" />
                    </svg>
                  )}
                  {loan.icon === 'car' && (
                    <CarFront size={22} strokeWidth={1.8} />
                  )}
                  {loan.icon === 'personal' && (
                    <CircleDollarSign size={22} strokeWidth={1.8} />
                  )}
                  {loan.icon === 'business' && (
                    <BriefcaseBusiness size={22} strokeWidth={1.8} />
                  )}
                </span>

                <strong>{loan.title}</strong>
                <small>{loan.description}</small>

                <span className="loan-type-radio">
                  {formData.loan_type === loan.value && (
                    <span className="loan-type-radio-dot" />
                  )}
                </span>
              </button>
            ))}
          </div>

          <div className="application-form-actions">
            <div className="application-action-buttons">
              <button
                type="button"
                className="application-secondary-button"
                onClick={goToApplications}
              >
                Cancel
              </button>
              <button
                type="button"
                className="application-primary-button"
                onClick={continueToApplicantDetails}
              >
                Continue to Applicant Details
              </button>
            </div>
          </div>
        </section>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="selected-loan-summary">
            <div>
              <small>Selected Loan Type</small>
              <strong>
                {loanTypes.find((loan) => loan.value === formData.loan_type)?.title}
              </strong>
            </div>
            <button type="button" onClick={goBackToLoanSelection}>
              Change Loan Type
            </button>
          </div>

          <div className="application-form-layout">
            {/* APPLICANT INFORMATION */}
            <section className="application-form-card">
              <div className="application-section-heading">
                <div className="application-section-icon">01</div>
                <div>
                  <h2>Applicant Information</h2>
                  <p>
                    Personal, contact and financial details of the applicant.
                  </p>
                </div>
              </div>

              <div className="application-fields-grid">
                <h3 className="form-subsection-heading">PERSONAL DETAILS</h3>
                {renderField({
                  label: 'Full Name',
                  name: 'applicant_full_name',
                  placeholder: 'Enter full name',
                  required: true,
                })}
                {renderField({
                  label: 'CNIC',
                  name: 'applicant_cnic',
                  placeholder: 'XXXXX-XXXXXXX-X',
                  required: true,
                })}
                {renderField({
                  label: 'Date of Birth',
                  name: 'applicant_date_of_birth',
                  placeholder: 'DD / MM / YYYY',
                  required: true,
                })}
                <h3 className="form-subsection-heading">CONTACT DETAILS</h3>
                {renderField({
                  label: 'Phone Number',
                  name: 'applicant_phone',
                  placeholder: '+92 3XX XXXXXXX',
                  required: true,
                })}
                {renderField({
                  label: 'Email Address',
                  name: 'applicant_email',
                  type: 'email',
                  placeholder: 'Enter email address',
                  required: true,
                })}
                {renderField({
                  label: 'Residential Address',
                  name: 'applicant_address',
                  placeholder: 'Enter residential address',
                  required: true,
                  fullWidth: true,
                  textarea: true,
                })}
                <h3 className="form-subsection-heading">EMPLOYMENT DETAILS</h3>
                {renderField({
                  label: 'Employer Name',
                  name: 'applicant_employer_name',
                  placeholder: 'Enter employer name',
                  required: true,
                })}
                {renderField({
                  label: 'Designation',
                  name: 'applicant_designation',
                  placeholder: 'Enter designation',
                  required: true,
                })}
                {renderField({
                  label: 'Employment Type',
                  name: 'applicant_employment_status',
                  placeholder: 'Select employment type',
                  options: employmentOptions,
                  required: true,
                })}
                {renderField({
                  label: 'Declared Monthly Income (PKR)',
                  name: 'applicant_monthly_income',
                  type: 'number',
                  placeholder: 'Enter monthly income',
                  min: '0',
                  inputStep: '0.01',
                  required: true,
                })}
                <h3 className="form-subsection-heading">FINANCIAL DETAILS</h3>
                {renderField({
                  label: 'Existing Loan Details',
                  name: 'applicant_existing_loan_details',
                  placeholder: 'Enter existing loan details',
                  fullWidth: true,
                  textarea: true,
                })}
                {renderField({
                  label: 'Monthly Instalments (PKR)',
                  name: 'applicant_monthly_installments',
                  type: 'number',
                  placeholder: 'Enter monthly instalments',
                  min: '0',
                  inputStep: '0.01',
                  required: true,
                })}
              </div>
            </section>

            {/* GUARANTOR INFORMATION */}
            <section className="application-form-card">
              <div className="application-section-heading">
                <div className="application-section-icon">02</div>
                <div>
                  <h2>Guarantor Information</h2>
                  <p>
                    Guarantor details are recorded by the loan officer and do
                    not require a separate account.
                  </p>
                </div>
              </div>

              <div className="application-fields-grid">
                <h3 className="form-subsection-heading">PERSONAL DETAILS</h3>
                {renderField({
                  label: 'Full Name',
                  name: 'guarantor_full_name',
                  placeholder: 'Enter full name',
                  required: true,
                })}
                {renderField({
                  label: 'CNIC',
                  name: 'guarantor_cnic',
                  placeholder: 'XXXXX-XXXXXXX-X',
                  required: true,
                })}
                {renderField({
                  label: 'Date of Birth',
                  name: 'guarantor_date_of_birth',
                  placeholder: 'DD / MM / YYYY',
                  required: true,
                })}
                <h3 className="form-subsection-heading">CONTACT DETAILS</h3>
                {renderField({
                  label: 'Phone Number',
                  name: 'guarantor_phone',
                  placeholder: '+92 3XX XXXXXXX',
                  required: true,
                })}
                {renderField({
                  label: 'Email Address',
                  name: 'guarantor_email',
                  type: 'email',
                  placeholder: 'Enter email address',
                  required: true,
                })}
                {renderField({
                  label: 'Residential Address',
                  name: 'guarantor_address',
                  placeholder: 'Enter residential address',
                  required: true,
                  fullWidth: true,
                  textarea: true,
                })}
                <h3 className="form-subsection-heading">EMPLOYMENT AND FINANCIAL DETAILS</h3>
                {renderField({
                  label: 'Employer Name',
                  name: 'guarantor_employer_name',
                  placeholder: 'Enter employer name',
                  required: true,
                })}
                {renderField({
                  label: 'Designation',
                  name: 'guarantor_designation',
                  placeholder: 'Enter designation',
                  required: true,
                })}
                {renderField({
                  label: 'Employment Type',
                  name: 'guarantor_employment_type',
                  placeholder: 'Select type',
                  options: employmentOptions,
                  required: true,
                })}
                {renderField({
                  label: 'Monthly Income (PKR)',
                  name: 'guarantor_monthly_income',
                  type: 'number',
                  placeholder: 'Enter monthly income',
                  min: '0',
                  inputStep: '0.01',
                  required: true,
                })}
                <h3 className="form-subsection-heading">FINANCIAL OBLIGATIONS</h3>
                {renderField({
                  label: 'Existing Loan Details',
                  name: 'guarantor_existing_loan_details',
                  placeholder: 'Enter existing loan details',
                  fullWidth: true,
                  textarea: true,
                })}
                {renderField({
                  label: 'Monthly Instalments (PKR)',
                  name: 'guarantor_monthly_installments',
                  type: 'number',
                  placeholder: 'Enter monthly instalments',
                  min: '0',
                  inputStep: '0.01',
                  required: true,
                })}
              </div>
            </section>

            {/* EXISTING LOAN DETAILS SECTION - PRESERVED */}
            <section className="application-form-card loan-details-card">
              <div className="application-section-heading">
                <div className="application-section-icon">03</div>
                <div>
                  <h2>Loan Details</h2>
                  <p>Provide the requested loan information.</p>
                </div>
              </div>

              <div className="application-fields-grid">
                <div className="application-field full-width">
                  <label htmlFor="loan_purpose">
                    Loan Purpose <span>*</span>
                  </label>
                  <textarea
                    id="loan_purpose"
                    name="loan_purpose"
                    value={formData.loan_purpose}
                    onChange={handleChange}
                    placeholder="Describe why the applicant needs this loan"
                    minLength={3}
                    required
                    rows={4}
                  />
                  {fieldErrors.loan_purpose && (
                    <small
                      style={{
                        color: '#d93025',
                        display: 'block',
                        marginTop: '5px',
                      }}
                    >
                      {fieldErrors.loan_purpose}
                    </small>
                  )}
                </div>

                {renderField({
                  label: 'Requested Amount (PKR)',
                  name: 'requested_amount',
                  type: 'number',
                  placeholder: 'Enter requested loan amount',
                  required: true,
                  min: '0.01',
                  inputStep: '0.01',
                })}

                {renderField({
                  label: 'Loan Term',
                  name: 'loan_term_months',
                  options: [
                    { value: '12', label: '12 Months (1 Year)' },
                    { value: '24', label: '24 Months (2 Years)' },
                    { value: '36', label: '36 Months (3 Years)' },
                    { value: '48', label: '48 Months (4 Years)' },
                    { value: '60', label: '60 Months (5 Years)' },
                    { value: '84', label: '84 Months (7 Years)' },
                    { value: '120', label: '120 Months (10 Years)' },
                    { value: '180', label: '180 Months (15 Years)' },
                    { value: '240', label: '240 Months (20 Years)' },
                  ],
                })}
              </div>

              <div className="loan-information-note">
                <strong>Important Information</strong>
                <p>
                  The application will initially be saved with Draft status.
                  The application number will be generated automatically
                  after submission.
                </p>
              </div>
            </section>
          </div>

          <div className="application-form-actions">
            <div className="application-action-buttons">
              <button
                type="button"
                className="application-secondary-button"
                onClick={goBackToLoanSelection}
                disabled={saving}
              >
                Back
              </button>
              <button
                type="submit"
                className="application-primary-button"
                disabled={saving}
              >
                {saving ? 'Saving Application...' : 'Save & Continue'}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  )
}

export default ApplicationForm
