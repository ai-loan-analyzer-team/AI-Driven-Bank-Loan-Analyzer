import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Plus,
  UserRound,
  LockKeyhole,
  ShieldCheck,
  BriefcaseBusiness,
  Check,
} from 'lucide-react'
import { getRoles, createStaff } from '../services/api'
import './CreateStaff.css'

const rolePermissions = {
  administrator: [
    'View assigned applications',
    'Review applicant documents',
    'View application analysis',
    'Update application status',
  ],
  'loan officer': [
    'View assigned applications',
    'Review applicant documents',
    'View application analysis',
    'Update application status',
  ],
  'document reviewer': [
    'Review applicant documents',
  ],
}

function CreateStaff() {
  const navigate = useNavigate()

  const [roles, setRoles] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [formData, setFormData] = useState({
    full_name: '',
    employee_id: '',
    email: '',
    phone_number: '',
    department: '',
    password: '',
    confirm_password: '',
    status: 'Active',
    role_id: '',
  })

  useEffect(() => {
    async function loadRoles() {
      try {
        setLoading(true)
        const rolesData = await getRoles()
        setRoles(rolesData)
      } catch (err) {
        setError(err.message || 'Unable to load staff roles.')
      } finally {
        setLoading(false)
      }
    }

    loadRoles()
  }, [])

  function handleChange(event) {
    const { name, value } = event.target

    setFormData((current) => ({
      ...current,
      [name]: value,
    }))
  }

  const selectedRole = roles.find(
    (role) => String(role.id) === formData.role_id
  )

  const selectedRoleName = selectedRole?.name?.toLowerCase() || ''
  const permissions = rolePermissions[selectedRoleName] || []

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (
      !formData.full_name.trim() ||
      !formData.employee_id.trim() ||
      !formData.email.trim() ||
      !formData.phone_number.trim()
    ) {
      setError('Please complete all required personal information fields.')
      return
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailPattern.test(formData.email.trim())) {
      setError('Please enter a valid email address.')
      return
    }

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long.')
      return
    }

    if (formData.password !== formData.confirm_password) {
      setError('Password and confirm password do not match.')
      return
    }

    if (!formData.role_id) {
      setError('Please select a staff role.')
      return
    }

    try {
      setSaving(true)

      await createStaff({
        employee_id: formData.employee_id.trim(),
        full_name: formData.full_name.trim(),
        email: formData.email.trim(),
        phone_number: formData.phone_number.trim(),
        department: formData.department || null,
        password: formData.password,
        role_id: Number(formData.role_id),
        is_active: formData.status === 'Active',
      })

      alert('Staff account created successfully!')
      navigate('/staff')
    } catch (err) {
      setError(err.message || 'Unable to create staff account.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <p>Loading staff roles...</p>
  }

  return (
    <div className="create-staff-page">
      <div className="create-staff-heading">
        <div>
          <h1>Create Staff Account</h1>
          <p>
            Add a new staff member and assign their role and access permissions.
          </p>
        </div>

        <button
          type="button"
          className="create-staff-back"
          onClick={() => navigate('/staff')}
        >
          <ArrowLeft size={16} />
          Back to Staff List
        </button>
      </div>

      {error && (
        <div className="create-staff-error" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="create-staff-layout">
          <div className="create-staff-left">
            <section className="create-staff-card">
              <div className="create-staff-card-heading">
                <span className="create-staff-icon">
                  <UserRound size={19} />
                </span>
                <div>
                  <h2>Personal Information</h2>
                  <p>Enter the staff member's basic information.</p>
                </div>
              </div>

              <div className="create-staff-fields">
                <div className="create-staff-field">
                  <label htmlFor="full_name">
                    Full Name <span>*</span>
                  </label>
                  <input
                    id="full_name"
                    name="full_name"
                    value={formData.full_name}
                    onChange={handleChange}
                    placeholder="Enter full name"
                    required
                  />
                </div>

                <div className="create-staff-field">
                  <label htmlFor="employee_id">
                    Employee ID <span>*</span>
                  </label>
                  <input
                    id="employee_id"
                    name="employee_id"
                    value={formData.employee_id}
                    onChange={handleChange}
                    placeholder="e.g. EMP-001"
                    required
                  />
                </div>

                <div className="create-staff-field">
                  <label htmlFor="email">
                    Email Address <span>*</span>
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter email address"
                    required
                  />
                </div>

                <div className="create-staff-field">
                  <label htmlFor="phone_number">
                    Phone Number <span>*</span>
                  </label>
                  <input
                    id="phone_number"
                    name="phone_number"
                    type="tel"
                    value={formData.phone_number}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                    required
                  />
                </div>

                <div className="create-staff-field">
                  <label htmlFor="department">Department</label>
                  <select
                    id="department"
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                  >
                    <option value="">Select department (optional)</option>
                    <option value="Administration">Administration</option>
                    <option value="Credit">Credit</option>
                    <option value="Finance">Finance</option>
                    <option value="Operations">Operations</option>
                    <option value="Risk Management">Risk Management</option>
                    <option value="Customer Service">Customer Service</option>
                    <option value="IT">IT</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
            </section>

            <section className="create-staff-card">
              <div className="create-staff-card-heading">
                <span className="create-staff-icon">
                  <LockKeyhole size={19} />
                </span>
                <div>
                  <h2>Account Details</h2>
                  <p>Set login credentials and account status.</p>
                </div>
              </div>

              <div className="create-staff-fields">
                <div className="create-staff-field">
                  <label htmlFor="password">
                    Password <span>*</span>
                  </label>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Create a password"
                    minLength={8}
                    required
                  />
                  <small>Minimum 8 characters.</small>
                </div>

                <div className="create-staff-field">
                  <label htmlFor="confirm_password">
                    Confirm Password <span>*</span>
                  </label>
                  <input
                    id="confirm_password"
                    name="confirm_password"
                    type="password"
                    value={formData.confirm_password}
                    onChange={handleChange}
                    placeholder="Re-enter password"
                    minLength={8}
                    required
                  />
                </div>

                <div className="create-staff-field">
                  <label htmlFor="status">Account Status</label>
                  <select
                    id="status"
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              </div>
            </section>

            <div className="create-staff-actions">
              <button
                type="button"
                className="create-staff-cancel"
                onClick={() => navigate('/staff')}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="create-staff-submit"
                disabled={saving}
              >
                <Plus size={17} />
                {saving ? 'Creating...' : 'Create'}
              </button>
            </div>
          </div>

          <div className="create-staff-right">
            <section className="create-staff-card">
              <div className="create-staff-card-heading">
                <span className="create-staff-icon">
                  <BriefcaseBusiness size={19} />
                </span>
                <div>
                  <h2>Role Assignment</h2>
                  <p>Choose the staff member's system role.</p>
                </div>
              </div>

              <div className="create-staff-field">
                <label htmlFor="role_id">
                  Staff Role <span>*</span>
                </label>
                <select
                  id="role_id"
                  name="role_id"
                  value={formData.role_id}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select a role</option>
                  {roles.map((role) => (
                    <option key={role.id} value={role.id}>
                      {role.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="create-staff-role-info">
                <strong>Role Information</strong>
                <p>
                  The selected role determines which modules and information
                  the staff member can access.
                </p>
              </div>
            </section>

            <section className="create-staff-card">
              <div className="create-staff-access-heading">
                <span className="create-staff-access-icon">
                  <ShieldCheck size={19} />
                </span>

                <div>
                  <h2>Access Permissions</h2>
                  <p>
                    Permissions are assigned according to the selected role.
                  </p>
                </div>
              </div>

              <div className="create-staff-access-divider"></div>

              {selectedRole ? (
                permissions.length > 0 ? (
                  <div className="create-staff-permissions">
                    {permissions.map((permission) => (
                      <div key={permission}>
                        <span>
                          <Check size={13} />
                        </span>
                        {permission}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="create-staff-permission-empty">
                    No permissions are configured for this role.
                  </p>
                )
              ) : (
                <p className="create-staff-permission-empty">
                  Select a role to view its permissions.
                </p>
              )}

              <p className="create-staff-permission-note">
                Actual permissions depend on the role assigned to the staff
                member.
              </p>
            </section>

            <section className="create-staff-security">
              <span className="create-staff-security-icon">
                <ShieldCheck size={19} />
              </span>
              <div>
                <strong>Account Security</strong>
                <p>
                  Staff accounts are protected through role-based access
                  control. All account activities are recorded in audit
                  records.
                </p>
              </div>
            </section>
          </div>
        </div>
      </form>
    </div>
  )
}

export default CreateStaff