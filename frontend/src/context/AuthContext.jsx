import { createContext, useContext, useEffect, useState } from 'react'
import { ROLE_META, ROLES } from '@/constants/roles'

const AuthContext = createContext(null)

function mapRoleLabelToKey(roleLabel) {
  switch (roleLabel) {
    case 'LYDO Officer':
      return ROLES.LYDO_OFFICER
    case 'SK Chairperson':
      return ROLES.SK_CHAIRPERSON
    case 'LGU Planning Office':
      return ROLES.PLANNING_OFFICE
    default:
      return ROLES.LYDO_OFFICER
  }
}

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return 'DS'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('docusense_user')
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })

  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('docusense_theme') || 'light'
    } catch {
      return 'light'
    }
  })

  useEffect(() => {
    const root = document.documentElement
    if (theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    try {
      localStorage.setItem('docusense_theme', theme)
    } catch {
      // ignore storage errors
    }
  }, [theme])

  const login = (roleKey = null, customUsername = '', directoryUsers = []) => {
    const trimmed = customUsername.trim().toLowerCase()
    const matched = trimmed
      ? directoryUsers.find(
          (u) =>
            u.username.toLowerCase() === trimmed ||
            (u.email && u.email.toLowerCase() === trimmed)
        )
      : null

    if (matched) {
      if (matched.status === 'Pending Approval') {
        return {
          ok: false,
          status: 'Pending Approval',
          message:
            'Your SK Chairperson registration is still pending LYDO Officer approval. Please wait for approval before signing in.',
        }
      }
      if (matched.status === 'Rejected') {
        return {
          ok: false,
          status: 'Rejected',
          message: `Your registration was rejected by the LYDO Officer: "${matched.rejectionReason || 'Verification failed'}".`,
        }
      }
      if (matched.status === 'Inactive') {
        return {
          ok: false,
          status: 'Inactive',
          message: 'Your account has been disabled. Please contact the LYDO Officer.',
        }
      }

      const resolvedRole = mapRoleLabelToKey(matched.role)
      const nextUser = {
        id: matched.id,
        name: matched.name,
        username: matched.username,
        email: matched.email || `${matched.username}@cabanglasan.gov.ph`,
        role: resolvedRole,
        office: matched.office,
        barangay: matched.barangay || null,
        initials: getInitials(matched.name),
      }
      setUser(nextUser)
      try {
        localStorage.setItem('docusense_user', JSON.stringify(nextUser))
      } catch {
        // ignore
      }
      return { ok: true, user: nextUser }
    }

    if (!roleKey) {
      return {
        ok: false,
        status: 'Invalid',
        message: 'Account not found. Check your username or office email and try again.',
      }
    }

    const meta = ROLE_META[roleKey] || ROLE_META[ROLES.LYDO_OFFICER]
    const nextUser = {
      ...meta.demoUser,
      username: customUsername.trim() || meta.demoUser.username,
    }
    setUser(nextUser)
    try {
      localStorage.setItem('docusense_user', JSON.stringify(nextUser))
    } catch {
      // ignore
    }
    return { ok: true, user: nextUser }
  }

  const updateProfile = (updates) => {
    setUser((prev) => {
      if (!prev) return prev
      const nextName = updates.name?.trim() || prev.name
      const next = {
        ...prev,
        ...updates,
        name: nextName,
        initials: getInitials(nextName),
      }
      try {
        localStorage.setItem('docusense_user', JSON.stringify(next))
      } catch {
        // ignore
      }
      return next
    })
  }

  const logout = () => {
    setUser(null)
    try {
      localStorage.removeItem('docusense_user')
    } catch {
      // ignore
    }
  }

  const toggleTheme = (next) => {
    setTheme((prev) => (next ? next : prev === 'dark' ? 'light' : 'dark'))
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        updateProfile,
        theme,
        toggleTheme,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
