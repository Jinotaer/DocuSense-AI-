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
  login: (username, password, turnstileToken = '') =>
    request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password, turnstileToken }),
    }),
  logout: () => request('/api/auth/logout', { method: 'POST' }),
  registerSk: (payload) =>
    request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  forgotPassword: (identifier, turnstileToken = '') =>
    request('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ identifier, turnstileToken }),
    }),
  resetPassword: ({ username, code, newPassword, turnstileToken = '' }) =>
    request('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ username, code, newPassword, turnstileToken }),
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
