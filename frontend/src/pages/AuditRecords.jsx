
import { useEffect, useMemo, useState } from 'react'
import { getAuditRecords } from '../services/api'
import './AuditRecords.css'

const ACTION_OPTIONS = ['LOGIN', 'UPDATE_STAFF']
const RECORDS_PER_PAGE = 5

function formatDate(dateValue) {
  if (!dateValue) return '—'

  const date = new Date(dateValue)

  if (Number.isNaN(date.getTime())) return '—'

  return date.toLocaleString()
}

function formatAction(action) {
  return action
    ? action.replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase())
    : '—'
}

function AuditRecords() {
  const [records, setRecords] = useState([])
  const [userId, setUserId] = useState('')
  const [action, setAction] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  const [appliedFilters, setAppliedFilters] = useState({})
  const [currentPage, setCurrentPage] = useState(1)

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [validationError, setValidationError] = useState('')

  useEffect(() => {
    let active = true

    async function loadRecords() {
      setLoading(true)
      setError('')

      try {
        const data = await getAuditRecords(appliedFilters)

        if (active) {
          setRecords(data)
          setCurrentPage(1)
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load audit records.')
          setRecords([])
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    loadRecords()

    return () => {
      active = false
    }
  }, [appliedFilters])

  const totalPages = Math.ceil(records.length / RECORDS_PER_PAGE)

  const paginatedRecords = useMemo(() => {
    const startIndex = (currentPage - 1) * RECORDS_PER_PAGE

    return records.slice(
      startIndex,
      startIndex + RECORDS_PER_PAGE
    )
  }, [records, currentPage])

  const loginCount = records.filter(
    (record) => record.action === 'LOGIN'
  ).length

  const staffUpdateCount = records.filter(
    (record) => record.action === 'UPDATE_STAFF'
  ).length

  function applyFilters(event) {
    event.preventDefault()
    setValidationError('')

    if (userId && (!Number.isInteger(Number(userId)) || Number(userId) <= 0)) {
      setValidationError('Please enter a valid positive User ID.')
      return
    }

    if (startDate && endDate && startDate > endDate) {
      setValidationError('Start Date cannot be later than End Date.')
      return
    }

    setCurrentPage(1)

    setAppliedFilters({
      user_id: userId.trim(),
      action,
      start_date: startDate,
      end_date: endDate,
    })
  }

  function resetFilters() {
    setUserId('')
    setAction('')
    setStartDate('')
    setEndDate('')
    setValidationError('')
    setCurrentPage(1)
    setAppliedFilters({})
  }

  function exportRecords() {
    if (records.length === 0) {
      return
    }

    const headers = [
      'Record ID',
      'User ID',
      'Action',
      'Object Type',
      'Object ID',
      'Date & Time',
    ]

    const rows = records.map((record) => [
      record.id,
      record.user_id ?? '',
      record.action,
      record.object_type ?? '',
      record.object_id ?? '',
      record.created_at,
    ])

    const csvContent = [headers, ...rows]
      .map((row) =>
        row
          .map((value) => `"${String(value ?? '').replace(/"/g, '""')}"`)
          .join(',')
      )
      .join('\n')

    const blob = new Blob(
      ['\uFEFF' + csvContent],
      { type: 'text/csv;charset=utf-8;' }
    )

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'audit-records.csv'
    document.body.appendChild(link)
    link.click()
    link.remove()

    URL.revokeObjectURL(url)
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
          disabled={loading || records.length === 0}
        >
          ↓ Export Records
        </button>
      </div>

      <div className="audit-stats-grid">
        <div className="audit-stat-card">
          <div className="audit-stat-icon purple-stat">▤</div>
          <div>
            <p>Records Returned</p>
            <h2>{records.length}</h2>
            <span>Current filters</span>
          </div>
        </div>

        <div className="audit-stat-card">
          <div className="audit-stat-icon blue-stat">↗</div>
          <div>
            <p>Login Activities</p>
            <h2>{loginCount}</h2>
            <span>Current results</span>
          </div>
        </div>

        <div className="audit-stat-card">
          <div className="audit-stat-icon green-stat">✓</div>
          <div>
            <p>Staff Updates</p>
            <h2>{staffUpdateCount}</h2>
            <span>Current results</span>
          </div>
        </div>
      </div>

      <section className="audit-filter-card">
        <div className="audit-section-heading">
          <div>
            <h2>Activity History</h2>
            <p>Search and filter recorded system activities.</p>
          </div>
        </div>

        <form onSubmit={applyFilters}>
          <div className="audit-filter-row">
            <div className="audit-filter-field">
              <label htmlFor="audit-user-id">User ID</label>
              <input
                id="audit-user-id"
                type="number"
                min="1"
                placeholder="Enter user ID"
                value={userId}
                onChange={(event) => setUserId(event.target.value)}
              />
            </div>

            <div className="audit-filter-field">
              <label htmlFor="audit-action">Action</label>
              <select
                id="audit-action"
                value={action}
                onChange={(event) => setAction(event.target.value)}
              >
                <option value="">All Actions</option>
                {ACTION_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {formatAction(option)}
                  </option>
                ))}
              </select>
            </div>

            <div className="audit-filter-field">
              <label htmlFor="audit-start-date">Start Date</label>
              <input
                id="audit-start-date"
                type="date"
                value={startDate}
                onChange={(event) => setStartDate(event.target.value)}
              />
            </div>

            <div className="audit-filter-field">
              <label htmlFor="audit-end-date">End Date</label>
              <input
                id="audit-end-date"
                type="date"
                value={endDate}
                onChange={(event) => setEndDate(event.target.value)}
                min={startDate || undefined}
              />
            </div>
          </div>

          {validationError && (
            <p className="audit-validation-message" role="alert">
              {validationError}
            </p>
          )}

          <div className="audit-filter-actions">
            <button
              className="audit-reset-button"
              type="button"
              onClick={resetFilters}
            >
              Reset Filters
            </button>

            <button
              className="audit-apply-button"
              type="submit"
              disabled={loading}
            >
              Apply Filters
            </button>
          </div>
        </form>
      </section>

      <section className="audit-table-card">
        <div className="audit-section-heading">
          <div>
            <h2>Audit Log Entries</h2>
            <p>Detailed history of recorded system activities.</p>
          </div>

          <span className="audit-record-count">
            {records.length} Records
          </span>
        </div>

        {loading ? (
          <div className="audit-message">
            Loading audit records...
          </div>
        ) : error ? (
          <div className="audit-error-message" role="alert">
            <strong>Unable to load audit records</strong>
            <p>{error}</p>
            <button
              type="button"
              onClick={() => setAppliedFilters({ ...appliedFilters })}
            >
              Try Again
            </button>
          </div>
        ) : (
          <>
            <div className="audit-table-wrapper">
              <table className="audit-table">
                <thead>
                  <tr>
                    <th>RECORD ID</th>
                    <th>USER ID</th>
                    <th>ACTION</th>
                    <th>OBJECT TYPE</th>
                    <th>OBJECT ID</th>
                    <th>DATE & TIME</th>
                  </tr>
                </thead>

                <tbody>
                  {paginatedRecords.map((record) => (
                    <tr key={record.id}>
                      <td>
                        <strong>#{record.id}</strong>
                      </td>

                      <td>{record.user_id ?? '—'}</td>

                      <td>
                        <span
                          className={`activity-badge activity-${record.action.toLowerCase().replaceAll('_', '-')}`}
                        >
                          {formatAction(record.action)}
                        </span>
                      </td>

                      <td>{record.object_type ?? '—'}</td>
                      <td>{record.object_id ?? '—'}</td>
                      <td>{formatDate(record.created_at)}</td>
                    </tr>
                  ))}

                  {records.length === 0 && (
                    <tr>
                      <td colSpan="6" className="audit-empty-state">
                        No audit records found for the selected filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {records.length > 0 && (
              <div className="audit-table-footer">
                <p>
                  Showing {(currentPage - 1) * RECORDS_PER_PAGE + 1}
                  {' - '}
                  {Math.min(
                    currentPage * RECORDS_PER_PAGE,
                    records.length
                  )}
                  {' of '}
                  {records.length} records
                </p>

                <div className="audit-pagination">
                  <button
                    type="button"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((page) => page - 1)}
                    aria-label="Previous page"
                  >
                    ‹
                  </button>

                  {Array.from({ length: totalPages }, (_, index) => (
                    <button
                      type="button"
                      key={index + 1}
                      className={
                        currentPage === index + 1 ? 'active-page' : ''
                      }
                      onClick={() => setCurrentPage(index + 1)}
                    >
                      {index + 1}
                    </button>
                  ))}

                  <button
                    type="button"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage((page) => page + 1)}
                    aria-label="Next page"
                  >
                    ›
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>

      <div className="audit-information">
        <strong>ⓘ Audit Trail Information</strong>
        <p>
          Audit records help maintain accountability and transparency.
          System activities are recorded for security and monitoring purposes.
          Records are displayed in newest-first order.
        </p>
      </div>
    </div>
  )
}

export default AuditRecords
