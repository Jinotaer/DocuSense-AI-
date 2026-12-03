async function request(path, options = {}) {
  const res = await fetch(path, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.error || 'Request failed')
    err.status = res.status
    err.accountStatus = data.status
    throw err
  }
  return data
}

export const authApi = {
  me: () => request('/api/auth/me'),
  login: (username, password) =>
    request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    }),
  logout: () => request('/api/auth/logout', { method: 'POST' }),
  registerSk: (payload) =>
    request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  forgotPassword: (identifier) =>
    request('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ identifier }),
    }),
  resetPassword: ({ username, code, newPassword }) =>
    request('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ username, code, newPassword }),
    }),
  changePassword: ({ currentPassword, newPassword }) =>
    request('/api/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    }),
  updateProfile: (payload) =>
    request('/api/auth/profile', {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),
  issueResetCode: (userId) =>
    request(`/api/users/${userId}/reset-code`, { method: 'POST' }),
}
