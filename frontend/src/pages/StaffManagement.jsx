
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './StaffManagement.css'

const initialStaff = [
  {
    id: 1,
    full_name: 'Ahmed Malik',
    email: 'ahmed.malik@bank.com',
    role: 'Administrator',
    status: 'Active',
    joined: '12 Oct 2026',
    initials: 'AM',
    color: '#635BFF',
  },
  {
    id: 2,
    full_name: 'Sara Khan',
    email: 'sara.khan@bank.com',
    role: 'Loan Officer',
    status: 'Active',
    joined: '08 Oct 2026',
    initials: 'SK',
    color: '#E58A45',
  },
  {
    id: 3,
    full_name: 'Usman Farooq',
    email: 'usman.farooq@bank.com',
    role: 'Document Reviewer',
    status: 'Active',
    joined: '05 Oct 2026',
    initials: 'UF',
    color: '#2E9D91',
  },
  {
    id: 4,
    full_name: 'Hina Aslam',
    email: 'hina.aslam@bank.com',
    role: 'Loan Officer',
    status: 'Inactive',
    joined: '28 Sep 2026',
    initials: 'HA',
    color: '#D16B8F',
  },
  {
    id: 5,
    full_name: 'Zain Abbas',
    email: 'zain.abbas@bank.com',
    role: 'Document Reviewer',
    status: 'Active',
    joined: '21 Sep 2026',
    initials: 'ZA',
    color: '#4686C9',
  },
  {
    id: 6,
    full_name: 'Maryam Raza',
    email: 'maryam.raza@bank.com',
    role: 'Loan Officer',
    status: 'Active',
    joined: '15 Sep 2026',
    initials: 'MR',
    color: '#9B72C7',
  },
]

function StaffManagement() {
  const navigate = useNavigate()

  const [staff, setStaff] = useState(initialStaff)
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('All Roles')
  const [statusFilter, setStatusFilter] = useState('All Status')
  const [openMenu, setOpenMenu] = useState(null)

  const filteredStaff = useMemo(() => {
    return staff.filter((member) => {
      const searchMatch =
        member.full_name.toLowerCase().includes(search.toLowerCase()) ||
        member.email.toLowerCase().includes(search.toLowerCase())

      const roleMatch =
        roleFilter === 'All Roles' || member.role === roleFilter

      const statusMatch =
        statusFilter === 'All Status' || member.status === statusFilter

      return searchMatch && roleMatch && statusMatch
    })
  }, [staff, search, roleFilter, statusFilter])

  function toggleStatus(id) {
    setStaff((current) =>
      current.map((member) =>
        member.id === id
          ? {
              ...member,
              status: member.status === 'Active' ? 'Inactive' : 'Active',
            }
          : member
      )
    )

    setOpenMenu(null)
  }

  function getRoleClass(role) {
    if (role === 'Administrator') return 'role-administrator'
    if (role === 'Loan Officer') return 'role-loan-officer'
    return 'role-document-reviewer'
  }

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
            <h2>24</h2>
          </div>
        </div>

        <div className="staff-stat-card">
          <div className="stat-icon green-stat">✓</div>
          <div>
            <p>Active Staff</p>
            <h2>21</h2>
          </div>
        </div>

        <div className="staff-stat-card">
          <div className="stat-icon red-stat">×</div>
          <div>
            <p>Inactive Staff</p>
            <h2>3</h2>
          </div>
        </div>

        <div className="staff-stat-card">
          <div className="stat-icon blue-stat">♢</div>
          <div>
            <p>Assigned Roles</p>
            <h2>3</h2>
          </div>
        </div>
      </div>

      <section className="staff-list-card">
        <div className="staff-list-heading">
          <div>
            <h2>Staff Accounts</h2>
            <p>View and manage all registered staff members.</p>
          </div>

          <span className="staff-count-badge">24 Staff Members</span>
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
            <option>All Roles</option>
            <option>Administrator</option>
            <option>Loan Officer</option>
            <option>Document Reviewer</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option>All Status</option>
            <option>Active</option>
            <option>Inactive</option>
          </select>
        </div>

        <div className="staff-table-wrapper">
          <table className="staff-table">
            <thead>
              <tr>
                <th>STAFF MEMBER</th>
                <th>EMAIL ADDRESS</th>
                <th>ASSIGNED ROLE</th>
                <th>STATUS</th>
                <th>JOINED DATE</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filteredStaff.map((member) => (
                <tr key={member.id}>
                  <td>
                    <div className="staff-member-cell">
                      <div
                        className="staff-avatar"
                        style={{ background: member.color }}
                      >
                        {member.initials}
                      </div>
                      <strong>{member.full_name}</strong>
                    </div>
                  </td>

                  <td>{member.email}</td>

                  <td>
                    <span className={`role-badge ${getRoleClass(member.role)}`}>
                      {member.role}
                    </span>
                  </td>

                  <td>
                    <span className={`staff-status ${member.status.toLowerCase()}`}>
                      <span className="status-dot" />
                      {member.status}
                    </span>
                  </td>

                  <td>{member.joined}</td>

                  <td>
                    <div className="staff-menu-container">
                      <button
                        className="staff-menu-button"
                        onClick={() =>
                          setOpenMenu(openMenu === member.id ? null : member.id)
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
                              member.status === 'Active'
                                ? 'menu-deactivate'
                                : 'menu-activate'
                            }
                            onClick={() => toggleStatus(member.id)}
                          >
                            {member.status === 'Active'
                              ? '⊗ Deactivate'
                              : '✓ Activate'}
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {filteredStaff.length === 0 && (
                <tr>
                  <td colSpan="6" className="staff-empty-state">
                    No staff members found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="staff-table-footer">
          <p>
            Showing {filteredStaff.length} of {staff.length} sample records
          </p>
        </div>
      </section>
    </div>
  )
}

export default StaffManagement
