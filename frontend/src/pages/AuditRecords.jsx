
import { useEffect, useMemo, useState } from 'react'
import './AuditRecords.css'

const auditData = [
  {
    id: 1,
    user: 'Administrator',
    activity: 'Login',
    description: 'Administrator logged into the system',
    ip: '192.168.1.101',
    date: 'Nov 26, 2026 09:42 AM',
    status: 'Success',
  },
  {
    id: 2,
    user: 'Ahmed Khan',
    activity: 'Application',
    description: 'Viewed loan application details',
    ip: '192.168.1.105',
    date: 'Nov 26, 2026 09:18 AM',
    status: 'Success',
  },
  {
    id: 3,
    user: 'Sarah Malik',
    activity: 'Analysis',
    description: 'Generated applicant risk analysis report',
    ip: '192.168.1.108',
    date: 'Nov 26, 2026 08:56 AM',
    status: 'Success',
  },
  {
    id: 4,
    user: 'Usman Ali',
    activity: 'Staff Management',
    description: 'Updated staff account information',
    ip: '192.168.1.112',
    date: 'Nov 25, 2026 04:35 PM',
    status: 'Success',
  },
  {
    id: 5,
    user: 'Ahmed Khan',
    activity: 'Document',
    description: 'Reviewed applicant uploaded documents',
    ip: '192.168.1.105',
    date: 'Nov 25, 2026 03:12 PM',
    status: 'Success',
  },
  {
    id: 6,
    user: 'Sarah Malik',
    activity: 'Login',
    description: 'Failed login attempt due to incorrect password',
    ip: '192.168.1.108',
    date: 'Nov 25, 2026 02:48 PM',
    status: 'Failed',
  },
]

function AuditRecords() {
  const [search, setSearch] = useState('')
  const [activityFilter, setActivityFilter] = useState('All Activities')
  const [userFilter, setUserFilter] = useState('All Users')
  const [statusFilter, setStatusFilter] = useState('All Status')
  const [currentPage, setCurrentPage] = useState(1)
  const recordsPerPage = 5
  const [fromDate, setFromDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [appliedFromDate, setAppliedFromDate] = useState('')
  const [appliedToDate, setAppliedToDate] = useState('')

  const filteredRecords = useMemo(() => {
    return auditData.filter((record) => {
      const searchMatch =
        record.user.toLowerCase().includes(search.toLowerCase()) ||
        record.description.toLowerCase().includes(search.toLowerCase()) ||
        record.ip.includes(search)

      const activityMatch =
        activityFilter === 'All Activities' ||
        record.activity === activityFilter

      const userMatch =
        userFilter === 'All Users' || record.user === userFilter

      const statusMatch =
        statusFilter === 'All Status' || record.status === statusFilter
        const recordDate = new Date(record.date)

        const fromMatch =
         !appliedFromDate || recordDate >= new Date(`${appliedFromDate}T00:00:00`)

        const toMatch =
         !appliedToDate || recordDate <= new Date(`${appliedToDate}T23:59:59`)

      return searchMatch && activityMatch && userMatch && statusMatch && fromMatch && toMatch
    })
  }, [search, activityFilter, userFilter, statusFilter, appliedFromDate, appliedToDate])
  const totalPages = Math.ceil(filteredRecords.length / recordsPerPage)

const paginatedRecords = filteredRecords.slice(
  (currentPage - 1) * recordsPerPage,
  currentPage * recordsPerPage
)
useEffect(() => {
  setCurrentPage(1)
}, [search, activityFilter, userFilter, statusFilter, appliedFromDate, appliedToDate])
  function exportRecords() {
  const headers = ['User', 'Activity', 'Description', 'IP Address', 'Date', 'Status']

  const rows = filteredRecords.map((record) => [
    record.user,
    record.activity,
    record.description,
    record.ip,
    record.date,
    record.status,
  ])

  const csvContent = [
    headers,
    ...rows,
  ]
    .map((row) =>
      row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(',')
    )
    .join('\n')

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = 'audit-records.csv'
  link.click()

  URL.revokeObjectURL(url)
}
  
  function resetFilters() {
    setSearch('')
    setActivityFilter('All Activities')
    setUserFilter('All Users')
    setStatusFilter('All Status')
    setFromDate('')
    setToDate('')
    setAppliedFromDate('')
    setAppliedToDate('')
}

  return (
    <div className="audit-page">
      <div className="audit-page-heading">
        <div>
          <h1>Audit Records</h1>
          <p>Monitor system activities and track staff actions.</p>
        </div>

        <button
  className="export-audit-button"
  type="button"
  onClick={exportRecords}
>
  ↓ Export Records
</button>
      </div>

      <div className="audit-stats-grid">
        <div className="audit-stat-card">
          <div className="audit-stat-icon purple-stat">▤</div>
          <div>
            <p>Total Activities</p>
            <h2>2,458</h2>
            <span>All Time</span>
          </div>
        </div>

        <div className="audit-stat-card">
          <div className="audit-stat-icon blue-stat">↗</div>
          <div>
            <p>Login Activities</p>
            <h2>186</h2>
            <span>Today</span>
          </div>
        </div>

        <div className="audit-stat-card">
          <div className="audit-stat-icon green-stat">♙</div>
          <div>
            <p>Staff Actions</p>
            <h2>42</h2>
            <span>Today</span>
          </div>
        </div>

        <div className="audit-stat-card">
          <div className="audit-stat-icon red-stat">!</div>
          <div>
            <p>Failed Login Attempts</p>
            <h2>3</h2>
            <span>Today</span>
          </div>
        </div>
      </div>

      <section className="audit-filter-card">
        <div className="audit-section-heading">
          <div>
            <h2>Activity History</h2>
            <p>Search and filter system activity records.</p>
          </div>
        </div>

        <div className="audit-filter-row">
          <div className="audit-search-box">
            <span>⌕</span>
            <input
              type="text"
              placeholder="Search user, description or IP..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            value={activityFilter}
            onChange={(e) => setActivityFilter(e.target.value)}
          >
            <option>All Activities</option>
            <option>Login</option>
            <option>Application</option>
            <option>Analysis</option>
            <option>Staff Management</option>
            <option>Document</option>
          </select>

          <select
            value={userFilter}
            onChange={(e) => setUserFilter(e.target.value)}
          >
            <option>All Users</option>
            <option>Administrator</option>
            <option>Ahmed Khan</option>
            <option>Sarah Malik</option>
            <option>Usman Ali</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option>All Status</option>
            <option>Success</option>
            <option>Failed</option>
          </select>
        </div>

        <div className="audit-date-filters">
  <div>
    <label>From Date</label>
    <input
      type="date"
      value={fromDate}
      onChange={(e) => setFromDate(e.target.value)}
    />
  </div>

  <div>
    <label>To Date</label>
    <input
      type="date"
      value={toDate}
      onChange={(e) => setToDate(e.target.value)}
    />
  </div>

  <button
    type="button"
    onClick={() => {
      if (fromDate && toDate && fromDate > toDate) {
        alert('From Date cannot be later than To Date.')
        return
      }

      setAppliedFromDate(fromDate)
      setAppliedToDate(toDate)
    }}
  >
    Apply Dates
  </button>
</div>
        
        <div className="audit-filter-actions">
          <button type="button" onClick={resetFilters}>
            Reset Filters
          </button>
        </div>
      </section>

      <section className="audit-table-card">
        <div className="audit-section-heading">
          <div>
            <h2>Audit Log Entries</h2>
            <p>Detailed history of recorded system activities.</p>
          </div>

          <span className="audit-record-count">2,458 Records</span>
        </div>

        <div className="audit-table-wrapper">
          <table className="audit-table">
            <thead>
              <tr>
                <th>USER</th>
                <th>ACTIVITY</th>
                <th>DESCRIPTION</th>
                <th>IP ADDRESS</th>
                <th>DATE & TIME</th>
                <th>STATUS</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {paginatedRecords.map((record) => (
                <tr key={record.id}>
                  <td><strong>{record.user}</strong></td>

                  <td>
                    <span className={`activity-badge activity-${record.activity.toLowerCase().replace(' ', '-')}`}>
                      {record.activity}
                    </span>
                  </td>

                  <td>{record.description}</td>
                  <td>{record.ip}</td>
                  <td>{record.date}</td>

                  <td>
                    <span className={`audit-status ${record.status.toLowerCase()}`}>
                      <span className="status-dot" />
                      {record.status}
                    </span>
                  </td>

                  <td>
                    <button
                      className="audit-view-button"
                      title="View record"
                      onClick={() => alert(record.description)}
                    >
                      ⋯
                    </button>
                  </td>
                </tr>
              ))}

              {filteredRecords.length === 0 && (
                <tr>
                  <td colSpan="7" className="audit-empty-state">
                    No audit records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="audit-table-footer">
          <p>
  Showing {filteredRecords.length === 0 ? 0 : (currentPage - 1) * recordsPerPage + 1}
  {' - '}
  {Math.min(currentPage * recordsPerPage, filteredRecords.length)}
  {' of '}
  {filteredRecords.length} records
</p>
          <div className="audit-pagination">
  <button
    disabled={currentPage === 1}
    onClick={() => setCurrentPage(currentPage - 1)}
  >
    ‹
  </button>

  {Array.from({ length: totalPages }, (_, index) => (
    <button
      key={index + 1}
      className={currentPage === index + 1 ? 'active-page' : ''}
      onClick={() => setCurrentPage(index + 1)}
    >
      {index + 1}
    </button>
  ))}

  <button
    disabled={currentPage === totalPages || totalPages === 0}
    onClick={() => setCurrentPage(currentPage + 1)}
  >
    ›
  </button>
</div>
        </div>
      </section>

      <div className="audit-information">
        <strong>ⓘ Audit Trail Information</strong>
        <p>
          Audit records help maintain accountability and transparency.
          System activities are recorded for security and monitoring purposes.
        </p>
      </div>
    </div>
  )
}

export default AuditRecords
