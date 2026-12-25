
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  getStaff,
  getRoles,
  createStaff,
  updateStaff,
  activateStaff,
  deactivateStaff,
} from '../services/api'
import './StaffForm.css'

function StaffForm() {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = Boolean(id)

  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    confirm_password: '',
    status: 'Active',
    role_id: '',
  })

  const [staffId, setStaffId] = useState(null)
  const [roles, setRoles] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadFormData() {
      try {
        setLoading(true)
        setError('')

        const rolesData = await getRoles()
        setRoles(rolesData)

        if (isEdit) {
          const staffData = await getStaff()
          const member = staffData.find(
            (staff) => staff.id === Number(id)
          )

          if (!member) {
            throw new Error('Staff account not found.')
          }

          setStaffId(member.id)

          setFormData({
            full_name: member.full_name,
            email: member.email,
            password: '',
            confirm_password: '',
            status: member.is_active ? 'Active' : 'Inactive',
            role_id: String(member.role_id),
          })
        } else {
          const loanOfficer = rolesData.find(
            (role) => role.name.toLowerCase() === 'loan officer'
          )

          setFormData((current) => ({
            ...current,
            role_id: loanOfficer
              ? String(loanOfficer.id)
              : String(rolesData[0]?.id || ''),
          }))
        }
      } catch (err) {
        setError(err.message || 'Unable to load staff information.')
      } finally {
        setLoading(false)
      }
    }

    loadFormData()
  }, [id, isEdit])

  function handleChange(e) {
    const { name, value } = e.target

    setFormData((current) => ({
      ...current,
      [name]: value,
    }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!formData.full_name.trim() || !formData.email.trim()) {
      setError('Please enter the staff name and email.')
      return
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailPattern.test(formData.email.trim())) {
      setError('Please enter a valid email address.')
      return
    }

    if (!formData.role_id) {
      setError('Please select a role.')
      return
    }

    if (!isEdit && formData.password.length < 8) {
      setError('Password must be at least 8 characters long.')
      return
    }

    if (!isEdit || formData.password || formData.confirm_password) {
      if (formData.password !== formData.confirm_password) {
        setError('Passwords do not match.')
        return
      }
    }

    try {
      setSaving(true)

      if (isEdit) {
        await updateStaff(staffId, {
          full_name: formData.full_name.trim(),
          email: formData.email.trim(),
          role_id: Number(formData.role_id),
        })

        const wasActive = formData.status === 'Active'
        const originalStaff = await getStaff()
        const updatedMember = originalStaff.find(
          (staff) => staff.id === staffId
        )

        if (updatedMember && updatedMember.is_active !== wasActive) {
          if (wasActive) {
            await activateStaff(staffId)
          } else {
            await deactivateStaff(staffId)
          }
        }

        alert('Staff details updated successfully!')
      } else {
        await createStaff({
          full_name: formData.full_name.trim(),
          email: formData.email.trim(),
          password: formData.password,
          role_id: Number(formData.role_id),
        })

        alert('Staff account created successfully!')
      }

      navigate('/staff')
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const selectedRole = roles.find(
    (role) => String(role.id) === formData.role_id
  )

  if (loading) {
    return <p>Loading staff information...</p>
  }

  return (
    <div className="staff-form-page">
      <div className="staff-form-heading">
        <div>
          <h1>{isEdit ? 'Edit Staff Account' : 'Create Staff Account'}</h1>
          <p>
            {isEdit
              ? 'Update staff information and account settings.'
              : 'Add a new staff member and assign their role and permissions.'}
          </p>
        </div>

        <button
          type="button"
          className="back-staff-button"
          onClick={() => navigate('/staff')}
        >
          ← Back to Staff
        </button>
      </div>

      {error && (
        <p style={{ color: '#D14343', marginBottom: '18px' }}>
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit}>
        <div className="staff-form-layout">
          <div className="staff-form-left">
            <section className="staff-form-card">
              <h2>Personal Information</h2>
              <p className="form-card-description">
                Enter the staff member's basic information.
              </p>

              {isEdit && (
                <div className="form-field">
                  <label>Staff ID</label>
                  <input value={`#${staffId}`} disabled />
                </div>
              )}

              <div className="form-field">
                <label>Full Name *</label>
                <input
                  type="text"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleChange}
                  placeholder="Enter full name"
                  required
                />
              </div>

              <div className="form-field">
                <label>Email Address *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter email address"
                  required
                />
              </div>
            </section>

            <section className="staff-form-card">
              <h2>Account Details</h2>
              <p className="form-card-description">
                {isEdit
                  ? 'Manage the staff account status.'
                  : 'Set up login credentials and account status.'}
              </p>

              {!isEdit && (
                <>
                  <div className="form-two-columns">
                    <div className="form-field">
                      <label>Password *</label>
                      <input
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="Enter password"
                        required
                        minLength={8}
                      />
                    </div>

                    <div className="form-field">
                      <label>Confirm Password *</label>
                      <input
                        type="password"
                        name="confirm_password"
                        value={formData.confirm_password}
                        onChange={handleChange}
                        placeholder="Confirm password"
                        required
                        minLength={8}
                      />
                    </div>
                  </div>

                  <p className="password-hint">
                    Password must be at least 8 characters long.
                  </p>
                </>
              )}

              {isEdit && (
                <div className="form-field">
                  <label>Account Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              )}
            </section>
          </div>

          <div className="staff-form-right">
            <section className="staff-form-card">
              <h2>Role Assignment</h2>
              <p className="form-card-description">
                Select the role for this staff member.
              </p>

              <div className="form-field">
                <label>Assigned Role *</label>
                <select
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

              <div className="role-info-box">
                <strong>Role-Based Access</strong>
                <p>
                  {selectedRole?.description ||
                    'Permissions are assigned automatically based on the selected role.'}
                </p>
              </div>
            </section>

            <section className="staff-form-card">
              <h2>Access Permissions</h2>
              <p className="form-card-description">
                Access is controlled by the assigned role.
              </p>

              <div className="permission-list">
                <p>Role: {selectedRole?.name || 'Not selected'}</p>
                <p>Permissions are managed by the system.</p>
              </div>

              <p className="permission-note">
                Actual permissions depend on the selected role.
              </p>
            </section>

            <section className="security-note">
              <div className="security-icon">✓</div>
              <div>
                <strong>Account Security</strong>
                <p>
                  Staff account information is protected.
                  Login credentials are securely managed.
                </p>
              </div>
            </section>
          </div>

          <div className="staff-form-actions">
            <button
              type="button"
              className="cancel-staff-button"
              onClick={() => navigate('/staff')}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="submit-staff-button"
              disabled={saving}
            >
              {saving
                ? 'Saving...'
                : isEdit
                  ? 'Save Changes'
                  : '+ Create Staff Account'}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}

export default StaffForm
