import { useNavigate } from 'react-router-dom'
import { Bell, Menu, Search } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useAppData } from '@/context/AppDataContext'
import { ROLE_META, ROLES } from '@/constants/roles'

function getWorkspaceHeader(user) {
  switch (user?.role) {
    case ROLES.LYDO_OFFICER:
      return 'Local Youth Development Office'
    case ROLES.SK_CHAIRPERSON:
      return `Sangguniang Kabataan · Barangay ${user?.barangay || 'Poblacion'}`
    case ROLES.PLANNING_OFFICE:
      return 'LGU Planning Office'
    default:
      return 'DocuSense AI'
  }
}

export function TopBar({ onOpenMobile }) {
  const { user } = useAuth()
  const { documents } = useAppData()
  const navigate = useNavigate()

  const flaggedCount = documents.filter(
    (d) => d.status === 'Pending Verification' && d.categoryConfidence < 75
  ).length

  const roleInfo = ROLE_META[user?.role]

  return (
    <header className="z-30 flex shrink-0 items-center justify-between gap-4 border-b border-border/75 bg-background/95 px-5 py-3 backdrop-blur-md sm:px-7">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Open menu"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground lg:hidden cursor-pointer"
        >
          <Menu className="h-4.5 w-4.5" />
        </button>
        <div className="min-w-0">
          <p className="truncate text-base font-semibold tracking-tight text-foreground">
            {getWorkspaceHeader(user)}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2.5">
        <button
          type="button"
          onClick={() => navigate('/tracking')}
          aria-label="Search documents"
          title="Search documents"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-xs transition-colors hover:bg-secondary hover:text-foreground cursor-pointer"
        >
          <Search className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() =>
            navigate(user?.role === 'LYDO_OFFICER' ? '/verify' : '/tracking')
          }
          aria-label="Notifications"
          title={
            flaggedCount > 0
              ? `${flaggedCount} low-confidence document(s) need review`
              : 'All caught up'
          }
          className="relative flex h-9 w-9 items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-xs transition-colors hover:bg-secondary hover:text-foreground cursor-pointer"
        >
          <Bell className="h-4 w-4" />
          {flaggedCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 flex h-4.5 min-w-[18px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
              {flaggedCount}
            </span>
          )}
        </button>

        {/* Clickable Pill user profile chip */}
        <button
          type="button"
          onClick={() => navigate('/profile')}
          title="View profile"
          className="flex items-center gap-2.5 rounded-full border border-border bg-card py-1 pr-3.5 pl-1 shadow-xs transition-colors hover:bg-secondary cursor-pointer"
        >
          <div className="flex h-7.5 w-7.5 items-center justify-center rounded-full bg-accent text-xs font-bold text-primary">
            {user?.initials || 'DS'}
          </div>
          <div className="hidden text-left sm:block">
            <p className="text-xs font-semibold leading-tight text-foreground">
              {user?.name}
            </p>
            <p className="text-[11px] leading-tight text-muted-foreground">
              {roleInfo?.label} · {roleInfo?.badge}
            </p>
          </div>
        </button>
      </div>
    </header>
  )
}
