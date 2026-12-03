import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutGrid,
  ClipboardCheck,
  Route,
  Clock,
  ShieldCheck,
  Inbox,
  Users,
  MapPin,
  BarChart3,
  Settings,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  Moon,
  X,
} from 'lucide-react'
import { DocuSenseLogo } from '@/components/brand/DocuSenseLogo'
import { useAuth } from '@/context/AuthContext'
import { useAppData } from '@/context/AppDataContext'
import { ROLES } from '@/constants/roles'
import { cn } from '@/lib/utils'

function getNavItems(role, pendingCount, inboxCount, pendingApprovalCount) {
  if (role === ROLES.LYDO_OFFICER) {
    return [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutGrid },
      { to: '/verify', label: 'Verification Queue', icon: ClipboardCheck, badge: pendingCount },
      { to: '/route', label: 'Routing', icon: Route },
      { to: '/tracking', label: 'Status Tracking', icon: Clock },
      { to: '/audit', label: 'Audit Ledger', icon: ShieldCheck },
      { to: '/ydis/registry', label: 'Youth Registry', icon: Users },
      { to: '/ydis/statistics', label: 'Youth Statistics', icon: BarChart3 },
      { to: '/barangays', label: 'Barangays', icon: MapPin },
      {
        to: '/users',
        label: 'Users & Approvals',
        icon: Users,
        badge: pendingApprovalCount,
      },
      { to: '/admin', label: 'Receiving Offices', icon: Settings },
    ]
  }

  if (role === ROLES.SK_CHAIRPERSON) {
    return [
      { to: '/sk/dashboard', label: 'Dashboard', icon: LayoutGrid },
      { to: '/tracking', label: 'Submit Documents', icon: Clock },
      { to: '/ydis/registry', label: 'Youth Registry', icon: Users },
      { to: '/ydis/statistics', label: 'Barangay Stats', icon: BarChart3 },
    ]
  }

  return [
    { to: '/planning/dashboard', label: 'Dashboard', icon: LayoutGrid },
    { to: '/inbox', label: 'Planning Inbox', icon: Inbox, badge: inboxCount },
    { to: '/tracking', label: 'Status Tracking', icon: Clock },
    { to: '/ydis/statistics', label: 'Youth Statistics', icon: BarChart3 },
  ]
}

export function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const { user, logout, theme, toggleTheme } = useAuth()
  const { documents, users } = useAppData()
  const navigate = useNavigate()

  const pendingCount = documents.filter((d) => d.status === 'Pending Verification').length
  const inboxCount = documents.filter(
    (d) =>
      d.routedOffices.includes('LGU Planning Office') &&
      !d.receivedByOffices.includes('LGU Planning Office')
  ).length
  const pendingApprovalCount = users.filter((u) => u.status === 'Pending Approval').length

  const navItems = getNavItems(user?.role, pendingCount, inboxCount, pendingApprovalCount)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const sidebarContent = (isMobile = false) => (
    <div className="flex h-full flex-col justify-between px-3.5 py-5">
      <div className="flex min-h-0 flex-1 flex-col">
        {/* Brand + Header Collapse Button */}
        <div
          className={cn(
            'flex items-center pb-6',
            collapsed && !isMobile ? 'flex-col gap-3 px-0' : 'justify-between px-2'
          )}
        >
          <div className="flex items-center gap-2.5 overflow-hidden">
            <DocuSenseLogo variant="tile" className="h-9 w-9 shrink-0" />
            {(!collapsed || isMobile) && (
              <div className="min-w-0">
                <p className="truncate text-md font-bold tracking-tight text-foreground">
                  DocuSense <span className="text-primary">AI</span>
                </p>
              </div>
            )}
          </div>

          {isMobile ? (
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-accent hover:text-foreground cursor-pointer"
              aria-label="Close navigation"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground cursor-pointer"
            >
              {collapsed ? (
                <PanelLeftOpen className="h-4.5 w-4.5" strokeWidth={1.5} />
              ) : (
                <PanelLeftClose className="h-4.5 w-4.5" strokeWidth={1.5} />
              )}
            </button>
          )}
        </div>

        {/* Navigation Links (scrolls internally if needed while sidebar stays sticky) */}
        <nav
          className="flex flex-1 flex-col gap-1 overflow-y-auto pr-0.5"
          aria-label="Main navigation"
        >
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'group flex items-center justify-between rounded-full px-3.5 py-2.5 text-sm font-medium transition-all duration-150',
                    isActive
                      ? 'bg-primary text-primary-foreground shadow-xs'
                      : 'text-sidebar-foreground hover:bg-accent/70 hover:text-foreground',
                    collapsed && !isMobile && 'justify-center px-0'
                  )
                }
                title={collapsed && !isMobile ? item.label : undefined}
              >
                {({ isActive }) => (
                  <>
                    <span className="flex items-center gap-3 overflow-hidden">
                      <Icon
                        className={cn(
                          'h-4 w-4 shrink-0',
                          isActive
                            ? 'text-primary-foreground'
                            : 'text-muted-foreground group-hover:text-foreground'
                        )}
                      />
                      {(!collapsed || isMobile) && (
                        <span className="truncate">{item.label}</span>
                      )}
                    </span>
                    {(!collapsed || isMobile) && item.badge > 0 && (
                      <span
                        className={cn(
                          'rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums',
                          isActive
                            ? 'bg-white/20 text-white'
                            : 'bg-primary/12 text-primary'
                        )}
                      >
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            )
          })}
        </nav>
      </div>

      {/* Bottom utilities: Theme toggle (with text) BEFORE Sign out */}
      <div className="mt-4 flex flex-col gap-1.5 border-t border-sidebar-border pt-4">
        <button
          type="button"
          role="switch"
          aria-checked={theme === 'dark'}
          onClick={() => toggleTheme()}
          aria-label="Toggle dark mode"
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          className={cn(
            'flex items-center justify-between rounded-full px-3.5 py-2.5 text-sm font-medium text-sidebar-foreground transition-colors hover:bg-accent/70 hover:text-foreground cursor-pointer',
            collapsed && !isMobile && 'justify-center px-0'
          )}
        >
          <span className="flex items-center gap-3 overflow-hidden">
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 shrink-0 text-primary" />
            ) : (
              <Moon className="h-4 w-4 shrink-0 text-primary" />
            )}
            {(!collapsed || isMobile) && (
              <span className="truncate">Dark mode</span>
            )}
          </span>
          {(!collapsed || isMobile) && (
            <span
              className={cn(
                'relative inline-flex h-5.5 w-10 shrink-0 items-center rounded-full p-0.5 transition-colors duration-200',
                theme === 'dark' ? 'bg-primary' : 'bg-input'
              )}
            >
              <span
                className={cn(
                  'h-4.5 w-4.5 rounded-full bg-white shadow-xs transition-transform duration-200',
                  theme === 'dark' ? 'translate-x-4.5' : 'translate-x-0'
                )}
              />
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={handleLogout}
          className={cn(
            'flex items-center gap-3 rounded-full px-3.5 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40 dark:hover:text-rose-400 cursor-pointer',
            collapsed && !isMobile && 'justify-center px-0'
          )}
          title={collapsed && !isMobile ? 'Sign out' : undefined}
        >
          <LogOut className="h-4 w-4 shrink-0" />
          {(!collapsed || isMobile) && <span>Sign out</span>}
        </button>
      </div>
    </div>
  )

  return (
    <>
      {/* Locked Full-Height Desktop Sidebar */}
      <aside
        className={cn(
          'hidden h-full shrink-0 border-r border-sidebar-border bg-sidebar transition-[width] duration-200 lg:block',
          collapsed ? 'w-[80px]' : 'w-[272px]'
        )}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileOpen(false)
          }}
        >
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <aside className="relative z-10 h-full w-[264px] bg-sidebar shadow-xl">
            {sidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  )
}
