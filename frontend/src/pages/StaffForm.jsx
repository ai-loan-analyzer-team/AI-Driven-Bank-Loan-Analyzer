
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import './StaffForm.css'

function StaffForm() {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = Boolean(id)

  const [formData, setFormData] = useState({
    full_name: '',
    employee_id: '',
    email: '',
    phone: '',
    department: '',
    password: '',
    confirm_password: '',
    status: 'Active',
    role: 'Loan Officer',
  })

  function handleChange(e) {
    const { name, value } = e.target

    setFormData((current) => ({
      ...current,
      [name]: value,
    }))
  }

  function handleSubmit(e) {
  e.preventDefault()

  if (!isEdit && formData.password.length < 8) {
    alert('Password must be at least 8 characters long.')
    return
  }

  if (formData.password !== formData.confirm_password) {
    alert('Passwords do not match.')
    return
  }

  alert(
    isEdit
      ? 'Staff details updated successfully!'
      : 'Staff account created successfully!'
  )

  navigate('/staff')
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
          ← Back to Staff List
        </button>
      </div>

      <form onSubmit={handleSubmit} className="staff-form-layout">
        <div className="staff-form-left">
          <section className="staff-form-card">
            <h2>Personal Information</h2>
            <p className="form-card-description">Enter the staff member's basic details.</p>

            <div className="form-field">
              <label>Full Name *</label>
              <input
                name="full_name"
                value={formData.full_name}
                onChange={handleChange}
                placeholder="Enter full name"
                required
              />
            </div>

            <div className="form-field">
              <label>Employee ID *</label>
              <input
                name="employee_id"
                value={formData.employee_id}
                onChange={handleChange}
                placeholder="e.g. EMP-001"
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
                placeholder="name@bank.com"
                required
              />
            </div>

            <div className="form-field">
              <label>Phone Number *</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+92 300 1234567"
                required
              />
            </div>

            <div className="form-field">
              <label>Department</label>
              <select
                name="department"
                value={formData.department}
                onChange={handleChange}
              >
                <option value="">Select department</option>
                <option>Administration</option>
                <option>Loan Department</option>
                <option>Document Verification</option>
                <option>Risk Assessment</option>
              </select>
            </div>
          </section>

          <section className="staff-form-card">
            <h2>Account Details</h2>
            <p className="form-card-description">Set up login credentials and account status.</p>

            <div className="form-two-columns">
              <div className="form-field">
                <label>Password {!isEdit && '*'}</label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder={isEdit ? 'Leave blank to keep current' : 'Enter password'}
                  required={!isEdit}
                  minLength={8}
                />
              </div>

              <div className="form-field">
                <label>Confirm Password {!isEdit && '*'}</label>
                <input
                  type="password"
                  name="confirm_password"
                  value={formData.confirm_password}
                  onChange={handleChange}
                  placeholder="Confirm password"
                  required={!isEdit}
                  minLength={8}
                />
              </div>
            </div>

            <p className="password-hint">Password must be at least 8 characters long.</p>

            <div className="form-field">
              <label>Account Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                <option>Active</option>
                <option>Inactive</option>
              </select>
            </div>
          </section>
        </div>

        <div className="staff-form-right">
          <section className="staff-form-card">
            <h2>Role Assignment</h2>
            <p className="form-card-description">Select the role for this staff member.</p>

            <div className="form-field">
              <label>Assigned Role *</label>
              <select
                name="role"
                value={formData.role}
                onChange={handleChange}
                required
              >
                <option>Administrator</option>
                <option>Loan Officer</option>
                <option>Document Reviewer</option>
              </select>
            </div>

            <div className="role-info-box">
              <strong>Role-Based Access</strong>
              <p>Permissions are assigned automatically based on the selected role.</p>
            </div>
          </section>

          <section className="staff-form-card">
            <h2>Access Permissions</h2>
            <p className="form-card-description">Permissions included with the selected role.</p>

            <div className="permission-list">
              <p><span>✓</span> View assigned applications</p>
              <p><span>✓</span> Review applicant documents</p>
              <p><span>✓</span> View application analysis</p>
              <p><span>✓</span> Update application status</p>
            </div>

            <p className="permission-note">
              Actual permissions depend on the selected role.
            </p>
          </section>

          <section className="security-note">
            <div className="security-icon">✓</div>
            <div>
              <strong>Account Security</strong>
              <p>Staff account information is protected. Login credentials are securely managed.</p>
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

          <button type="submit" className="submit-staff-button">
            {isEdit ? 'Save Changes' : '+ Create Staff Account'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default StaffForm
