export const ROLES = {
  LYDO_OFFICER: 'LYDO_OFFICER',
  SK_CHAIRPERSON: 'SK_CHAIRPERSON',
  PLANNING_OFFICE: 'PLANNING_OFFICE',
}

export const ROLE_META = {
  [ROLES.LYDO_OFFICER]: {
    label: 'LYDO Officer',
    badge: 'Admin + Verifier',
    description:
      'System administrator & verifier: manages barangays and SK approvals, verifies AI predictions, routes documents, and monitors the audit ledger.',
    defaultRoute: '/dashboard',
    demoUser: {
      id: 'usr-lydo-01',
      name: 'Ralf G. Rapirap',
      username: 'lydo',
      email: 'lydo@cabanglasan.gov.ph',
      role: ROLES.LYDO_OFFICER,
      office: 'Local Youth Development Office',
      barangay: null,
      initials: 'RR',
    },
  },
  [ROLES.SK_CHAIRPERSON]: {
    label: 'SK Chairperson',
    badge: 'Barangay Poblacion',
    description: 'Uploads SK council plans & youth org documents, tracks status, and encodes youth data.',
    defaultRoute: '/sk/dashboard',
    demoUser: {
      id: 'usr-sk-01',
      name: 'SK Chairperson · Poblacion',
      username: 'sk.poblacion',
      email: 'sk.poblacion@cabanglasan.gov.ph',
      role: ROLES.SK_CHAIRPERSON,
      office: 'SK Council · Brgy. Poblacion',
      barangay: 'Poblacion',
      initials: 'SP',
    },
  },
  [ROLES.PLANNING_OFFICE]: {
    label: 'LGU Planning Office',
    badge: 'Receiving Office',
    description: 'Receives verified routed plans, acknowledges receipt, and views aggregated youth statistics.',
    defaultRoute: '/planning/dashboard',
    demoUser: {
      id: 'usr-plan-01',
      name: 'LGU Planning Staff',
      username: 'planning',
      email: 'planning@cabanglasan.gov.ph',
      role: ROLES.PLANNING_OFFICE,
      office: 'LGU Planning Office',
      barangay: null,
      initials: 'LP',
    },
  },
}

// Strict RBAC permissions: only SK Chairpersons encode/edit youth data
export const PERMISSIONS = {
  canUploadDocument: (role) =>
    role === ROLES.SK_CHAIRPERSON || role === ROLES.LYDO_OFFICER,
  canVerifyDocument: (role) => role === ROLES.LYDO_OFFICER,
  canRouteDocument: (role) => role === ROLES.LYDO_OFFICER,
  canViewAuditLedger: (role) => role === ROLES.LYDO_OFFICER,
  canManageAdmin: (role) => role === ROLES.LYDO_OFFICER,
  canReceiveInbox: (role) => role === ROLES.PLANNING_OFFICE,
  canEncodeYouth: (role) => role === ROLES.SK_CHAIRPERSON,
  canViewYouthRegistry: (role) =>
    role === ROLES.SK_CHAIRPERSON || role === ROLES.LYDO_OFFICER,
  canViewYouthStats: (role) =>
    role === ROLES.LYDO_OFFICER ||
    role === ROLES.PLANNING_OFFICE ||
    role === ROLES.SK_CHAIRPERSON,
}
