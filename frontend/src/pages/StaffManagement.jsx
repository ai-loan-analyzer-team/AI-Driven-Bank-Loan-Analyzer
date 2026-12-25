
import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  getStaff,
  getRoles,
  activateStaff,
  deactivateStaff,
} from '../services/api'
import './StaffManagement.css'

const avatarColors = [
  '#635BFF',
  '#E58A45',
  '#2E9D91',
  '#D16B8F',
  '#4686C9',
  '#9B72C7',
]

function StaffManagement() {
  const navigate = useNavigate()

  const [staff, setStaff] = useState([])
  const [roles, setRoles] = useState([])
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('All Roles')
  const [statusFilter, setStatusFilter] = useState('All Status')
  const [openMenu, setOpenMenu] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true)
        setError('')

        const [staffData, rolesData] = await Promise.all([
          getStaff(),
          getRoles(),
        ])

        setStaff(staffData)
        setRoles(rolesData)
      } catch (err) {
        setError(err.message || 'Unable to load staff records.')
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  function getRoleName(roleId) {
    const role = roles.find((item) => item.id === roleId)
    return role ? role.name : 'Unknown Role'
  }

  function getInitials(name) {
    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toUpperCase()
  }

  function getRoleClass(role) {
    const normalizedRole = role.toLowerCase()

    if (normalizedRole === 'administrator') {
      return 'role-administrator'
    }

    if (normalizedRole === 'loan officer') {
      return 'role-loan-officer'
    }

    return 'role-document-reviewer'
  }

  const filteredStaff = useMemo(() => {
    return staff.filter((member) => {
      const name = member.full_name.toLowerCase()
      const email = member.email.toLowerCase()
      const role = getRoleName(member.role_id)
      const status = member.is_active ? 'Active' : 'Inactive'

      const searchMatch =
        name.includes(search.toLowerCase()) ||
        email.includes(search.toLowerCase())

      const roleMatch =
        roleFilter === 'All Roles' || role === roleFilter

      const statusMatch =
        statusFilter === 'All Status' || status === statusFilter

      return searchMatch && roleMatch && statusMatch
    })
  }, [staff, roles, search, roleFilter, statusFilter])

  async function toggleStatus(member) {
    try {
      setError('')

      if (member.is_active) {
        await deactivateStaff(member.id)
      } else {
        await activateStaff(member.id)
      }

      setStaff((current) =>
        current.map((item) =>
          item.id === member.id
            ? { ...item, is_active: !item.is_active }
            : item
        )
      )

      setOpenMenu(null)
    } catch (err) {
      setError(err.message || 'Unable to update staff status.')
    }
  }

  const activeCount = staff.filter((member) => member.is_active).length
  const inactiveCount = staff.length - activeCount
  const assignedRolesCount = new Set(
    staff.map((member) => member.role_id)
  ).size

  return (
    <div className="staff-management">
      <div className="staff-page-heading">
        <div>
          <h1>Staff Management</h1>
          <p>Manage staff accounts, roles, and access permissions.</p>
        </div>

        <button
          className="add-staff-button"
          onClick={() => navigate('/staff/new')}
        >
          <span>+</span> Add New Staff
        </button>
      </div>

      <div className="staff-stats-grid">
        <div className="staff-stat-card">
          <div className="stat-icon purple-stat">♙</div>
          <div>
            <p>Total Staff</p>
            <h2>{staff.length}</h2>
          </div>
        </div>

        <div className="staff-stat-card">
          <div className="stat-icon green-stat">✓</div>
          <div>
            <p>Active Staff</p>
            <h2>{activeCount}</h2>
          </div>
        </div>

        <div className="staff-stat-card">
          <div className="stat-icon red-stat">×</div>
          <div>
            <p>Inactive Staff</p>
            <h2>{inactiveCount}</h2>
          </div>
        </div>

        <div className="staff-stat-card">
          <div className="stat-icon blue-stat">♧</div>
          <div>
            <p>Assigned Roles</p>
            <h2>{assignedRolesCount}</h2>
          </div>
        </div>
      </div>

      <section className="staff-list-card">
        <div className="staff-list-heading">
          <div>
            <h2>Staff Accounts</h2>
            <p>View and manage all registered staff members.</p>
          </div>

          <span className="staff-count-badge">
            {staff.length} Staff Members
          </span>
        </div>

        <div className="staff-filter-row">
          <div className="staff-search-box">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search by name or email"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="All Roles">All Roles</option>
            {roles.map((role) => (
              <option key={role.id} value={role.name}>
                {role.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All Status">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>

        {error && (
          <p className="staff-empty-state" role="alert">
            {error}
          </p>
        )}

        <div className="staff-table-wrapper">
          <table className="staff-table">
            <thead>
              <tr>
                <th>STAFF MEMBER</th>
                <th>EMAIL ADDRESS</th>
                <th>ASSIGNED ROLE</th>
                <th>STATUS</th>
                <th>STAFF ID</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="staff-empty-state">
                    Loading staff records...
                  </td>
                </tr>
              ) : filteredStaff.length === 0 ? (
                <tr>
                  <td colSpan="6" className="staff-empty-state">
                    No staff members found.
                  </td>
                </tr>
              ) : (
                filteredStaff.map((member) => {
                  const role = getRoleName(member.role_id)
                  const status = member.is_active ? 'Active' : 'Inactive'

                  return (
                    <tr key={member.id}>
                      <td>
                        <div className="staff-member-cell">
                          <div
                            className="staff-avatar"
                            style={{
                              background:
                                avatarColors[member.id % avatarColors.length],
                            }}
                          >
                            {getInitials(member.full_name)}
                          </div>
                          <strong>{member.full_name}</strong>
                        </div>
                      </td>

                      <td>{member.email}</td>

                      <td>
                        <span className={`role-badge ${getRoleClass(role)}`}>
                          {role}
                        </span>
                      </td>

                      <td>
                        <span className={`staff-status ${status.toLowerCase()}`}>
                          <span className="status-dot" />
                          {status}
                        </span>
                      </td>

                      <td>#{member.id}</td>

                      <td>
                        <div className="staff-menu-container">
                          <button
                            className="staff-menu-button"
                            onClick={() =>
                              setOpenMenu(
                                openMenu === member.id ? null : member.id
                              )
                            }
                            aria-label={`Actions for ${member.full_name}`}
                          >
                            ⋯
                          </button>

                          {openMenu === member.id && (
                            <div className="staff-action-menu">
                              <button
                                onClick={() => {
                                  setOpenMenu(null)
                                  navigate(`/staff/${member.id}/edit`)
                                }}
                              >
                                ✎ Edit
                              </button>

                              <button
                                className={
                                  member.is_active
                                    ? 'menu-deactivate'
                                    : 'menu-activate'
                                }
                                onClick={() => toggleStatus(member)}
                              >
                                {member.is_active
                                  ? '⊗ Deactivate'
                                  : '✓ Activate'}
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="staff-table-footer">
          <p>
            Showing {filteredStaff.length} of {staff.length} staff records
          </p>
        </div>
      </section>
    </div>
  )
}

export default StaffManagement
