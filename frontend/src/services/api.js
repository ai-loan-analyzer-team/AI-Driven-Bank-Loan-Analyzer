
const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'

export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem('accessToken')

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    const detail = Array.isArray(data.detail)
      ? data.detail.map((item) => item.msg).join(', ')
      : data.detail

    throw new Error(detail || 'Something went wrong')
  }

  return data
}

export async function login(email, password) {
  const data = await apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })

  localStorage.setItem('accessToken', data.access_token)
  return data
}

export async function logout() {
  try {
    await apiRequest('/auth/logout', {
      method: 'POST',
    })
  } finally {
    localStorage.removeItem('accessToken')
  }
}

export function getStaff() {
  return apiRequest('/staff/')
}

export function getRoles() {
  return apiRequest('/roles/')
}

export function getPermissions() {
  return apiRequest('/roles/permissions')
}

export function getMyPermissions() {
  return apiRequest('/roles/my-permissions')
}

export function createStaff(staff) {
  return apiRequest('/staff/', {
    method: 'POST',
    body: JSON.stringify(staff),
  })
}

export function updateStaff(id, staff) {
  return apiRequest(`/staff/${id}`, {
    method: 'PUT',
    body: JSON.stringify(staff),
  })
}

export function activateStaff(id) {
  return apiRequest(`/staff/${id}/activate`, {
    method: 'PATCH',
  })
}

export function deactivateStaff(id) {
  return apiRequest(`/staff/${id}/deactivate`, {
    method: 'PATCH',
  })
}

export function assignRole(user_id, role_id) {
  return apiRequest('/roles/assign', {
    method: 'POST',
    body: JSON.stringify({ user_id, role_id }),
  })
}

export function getAuditRecords(filters = {}) {
  const params = new URLSearchParams()

  if (filters.user_id) {
    params.set('user_id', filters.user_id)
  }

  if (filters.action) {
    params.set('action', filters.action)
  }

  if (filters.start_date) {
    params.set('start_date', filters.start_date)
  }

  if (filters.end_date) {
    params.set('end_date', filters.end_date)
  }

  const queryString = params.toString()

  return apiRequest(
    `/audit-records/${queryString ? `?${queryString}` : ''}`
  )
}

export function createApplication(application) {
  return apiRequest('/applications/', {
    method: 'POST',
    body: JSON.stringify(application),
  })
}

export function getApplications(filters = {}, options = {}) {
  const params = new URLSearchParams()

  const search = filters.search?.trim()
  if (search) {
    params.set('search', search)
  }

  if (filters.loan_type) {
    params.set('loan_type', filters.loan_type)
  }

  if (filters.status) {
    params.set('status', filters.status)
  }

  const queryString = params.toString()

  return apiRequest(
    `/applications/${queryString ? `?${queryString}` : ''}`,
    options
  )
}

export function getApplicationById(id) {
  return apiRequest(`/applications/${id}`)
}