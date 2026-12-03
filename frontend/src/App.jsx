import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider, useAuth } from '@/context/AuthContext'
import { AppDataProvider } from '@/context/AppDataContext'
import { ROLES, ROLE_META } from '@/constants/roles'
import { ProtectedRoute } from '@/components/common/ProtectedRoute'
import { AppLayout } from '@/layouts/AppLayout'
import { LoginPage } from '@/pages/auth/LoginPage'
import { RegisterSkPage } from '@/pages/auth/RegisterSkPage'
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage'
import { ResetPasswordPage } from '@/pages/auth/ResetPasswordPage'
import { LydoDashboardPage } from '@/pages/lydo/LydoDashboardPage'
import { VerificationPage } from '@/pages/lydo/VerificationPage'
import { RoutingPage } from '@/pages/lydo/RoutingPage'
import { AuditLedgerPage } from '@/pages/lydo/AuditLedgerPage'
import { AdminManagementPage } from '@/pages/lydo/AdminManagementPage'
import { BarangayManagementPage } from '@/pages/lydo/BarangayManagementPage'
import { UserManagementPage } from '@/pages/lydo/UserManagementPage'
import { SkDashboardPage } from '@/pages/sk/SkDashboardPage'
import { UploadDocumentPage } from '@/pages/sk/UploadDocumentPage'
import { YdisRegistryPage } from '@/pages/sk/YdisRegistryPage'
import { PlanningDashboardPage } from '@/pages/planning/PlanningDashboardPage'
import { PlanningInboxPage } from '@/pages/planning/PlanningInboxPage'
import { StatusTrackingPage } from '@/pages/shared/StatusTrackingPage'
import { YdisStatisticsPage } from '@/pages/shared/YdisStatisticsPage'
import { ProfilePage } from '@/pages/shared/ProfilePage'

function RootRedirect() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  return <Navigate to={ROLE_META[user.role]?.defaultRoute || '/dashboard'} replace />
}

export default function App() {
  return (
    <AuthProvider>
      <AppDataProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterSkPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/" element={<RootRedirect />} />

            <Route
              element={
                <ProtectedRoute>
                  <AppLayout />
                </ProtectedRoute>
              }
            >
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute allowedRoles={[ROLES.LYDO_OFFICER]}>
                    <LydoDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/sk/dashboard"
                element={
                  <ProtectedRoute allowedRoles={[ROLES.SK_CHAIRPERSON]}>
                    <SkDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/upload"
                element={
                  <ProtectedRoute
                    allowedRoles={[ROLES.SK_CHAIRPERSON, ROLES.LYDO_OFFICER]}
                  >
                    <UploadDocumentPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/verify"
                element={
                  <ProtectedRoute allowedRoles={[ROLES.LYDO_OFFICER]}>
                    <VerificationPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/verify/:id"
                element={
                  <ProtectedRoute allowedRoles={[ROLES.LYDO_OFFICER]}>
                    <VerificationPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/route"
                element={
                  <ProtectedRoute allowedRoles={[ROLES.LYDO_OFFICER]}>
                    <RoutingPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/route/:id"
                element={
                  <ProtectedRoute allowedRoles={[ROLES.LYDO_OFFICER]}>
                    <RoutingPage />
                  </ProtectedRoute>
                }
              />
              <Route path="/tracking" element={<StatusTrackingPage />} />
              <Route
                path="/planning/dashboard"
                element={
                  <ProtectedRoute allowedRoles={[ROLES.PLANNING_OFFICE]}>
                    <PlanningDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/inbox"
                element={
                  <ProtectedRoute allowedRoles={[ROLES.PLANNING_OFFICE]}>
                    <PlanningInboxPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/audit"
                element={
                  <ProtectedRoute allowedRoles={[ROLES.LYDO_OFFICER]}>
                    <AuditLedgerPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/ydis/registry"
                element={
                  <ProtectedRoute
                    allowedRoles={[ROLES.SK_CHAIRPERSON, ROLES.LYDO_OFFICER]}
                  >
                    <YdisRegistryPage />
                  </ProtectedRoute>
                }
              />
              <Route path="/ydis/statistics" element={<YdisStatisticsPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route
                path="/barangays"
                element={
                  <ProtectedRoute allowedRoles={[ROLES.LYDO_OFFICER]}>
                    <BarangayManagementPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/users"
                element={
                  <ProtectedRoute allowedRoles={[ROLES.LYDO_OFFICER]}>
                    <UserManagementPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={[ROLES.LYDO_OFFICER]}>
                    <AdminManagementPage />
                  </ProtectedRoute>
                }
              />
            </Route>

            <Route path="*" element={<RootRedirect />} />
          </Routes>
        </BrowserRouter>
      </AppDataProvider>
    </AuthProvider>
  )
}
