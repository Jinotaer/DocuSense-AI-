import { useMemo, useState } from 'react'
import { Skeleton } from 'boneyard-js/react'
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  KeyRound,
  Pencil,
  Plus,
  Search,
  XCircle,
} from 'lucide-react'
import { authApi } from '@/api/authApi'
import { useAppData } from '@/context/AppDataContext'
import { useInitialLoading } from '@/hooks/useInitialLoading'
import { PageHeader } from '@/components/common/PageHeader'
import { SkeletonFallback } from '@/components/common/SkeletonFallback'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog } from '@/components/ui/dialog'
import { Input, Label, Select, Textarea } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'

const ROLE_OPTIONS = [
  'LYDO Officer',
  'SK Chairperson',
  'LGU Planning Office',
]

const STATUS_BADGE = {
  Active: 'success',
  'Pending Approval': 'warning',
  Rejected: 'danger',
  Inactive: 'secondary',
}

const EMPTY_USER = {
  name: '',
  username: '',
  role: 'SK Chairperson',
  office: 'Barangay Poblacion',
  barangay: 'Poblacion',
}

export function UserManagementPage() {
  const {
    users,
    barangays,
    addUser,
    updateUser,
    toggleUserStatus,
    approveUser,
    rejectUser,
  } = useAppData()
  const loading = useInitialLoading(320)

  const [activeTab, setActiveTab] = useState('pending') // pending | all
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('All')
  const [statusFilter, setStatusFilter] = useState('All')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [form, setForm] = useState(EMPTY_USER)
  const [notice, setNotice] = useState('')

  // Approve / Reject dialogs
  const [approveTarget, setApproveTarget] = useState(null)
  const [replaceExisting, setReplaceExisting] = useState(true)
  const [rejectTarget, setRejectTarget] = useState(null)
  const [rejectReason, setRejectReason] = useState('')
  const [issuedCodeInfo, setIssuedCodeInfo] = useState(null)

  const handleGenerateResetCode = async (targetUser) => {
    try {
      const res = await authApi.issueResetCode(targetUser.id)
      setIssuedCodeInfo({
        name: targetUser.name,
        username: res.username,
        code: res.code,
        minutes: res.expiresInMinutes,
      })
    } catch {
      // Fallback 6-digit code in offline frontend-only demo mode
      const fallbackCode = String(Math.floor(100000 + Math.random() * 900000))
      setIssuedCodeInfo({
        name: targetUser.name,
        username: targetUser.username,
        code: fallbackCode,
        minutes: 15,
      })
    }
  }

  const pendingUsers = useMemo(
    () => users.filter((u) => u.status === 'Pending Approval'),
    [users]
  )

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase()
    return users.filter((u) => {
      const matchesRole = roleFilter === 'All' || u.role === roleFilter
      const matchesStatus = statusFilter === 'All' || u.status === statusFilter
      const matchesQuery =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q) ||
        (u.office || '').toLowerCase().includes(q) ||
        (u.barangay || '').toLowerCase().includes(q)
      return matchesRole && matchesStatus && matchesQuery
    })
  }, [users, search, roleFilter, statusFilter])

  const existingSkForTarget = useMemo(() => {
    if (!approveTarget?.barangay) return null
    return users.find(
      (u) =>
        u.id !== approveTarget.id &&
        u.role === 'SK Chairperson' &&
        u.barangay === approveTarget.barangay &&
        u.status === 'Active'
    )
  }, [users, approveTarget])

  const openAddModal = () => {
    setEditingUser(null)
    setForm({
      ...EMPTY_USER,
      barangay: barangays[0]?.name || 'Poblacion',
      office: `Barangay ${barangays[0]?.name || 'Poblacion'}`,
    })
    setModalOpen(true)
  }

  const openEditModal = (u) => {
    setEditingUser(u)
    setForm({
      name: u.name,
      username: u.username,
      role: u.role,
      office: u.office || '',
      barangay: u.barangay || barangays[0]?.name || 'Poblacion',
    })
    setModalOpen(true)
  }

  const handleSave = (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.username.trim()) return

    const isSk = form.role === 'SK Chairperson'
    const payload = {
      name: form.name.trim(),
      username: form.username.trim(),
      role: form.role,
      barangay: isSk ? form.barangay : null,
      office: isSk ? `Barangay ${form.barangay}` : form.office.trim() || form.role,
    }

    if (editingUser) {
      updateUser(editingUser.id, payload)
      setNotice(`Updated account for ${payload.name}.`)
    } else {
      addUser(payload)
      setNotice(`Created new account for ${payload.name}.`)
    }

    setModalOpen(false)
    setEditingUser(null)
    setForm(EMPTY_USER)
  }

  const handleTriggerApprove = (u) => {
    const conflict = users.find(
      (other) =>
        other.id !== u.id &&
        other.role === 'SK Chairperson' &&
        other.barangay === u.barangay &&
        other.status === 'Active'
    )
    if (conflict) {
      setReplaceExisting(true)
      setApproveTarget(u)
      return
    }
    approveUser(u.id)
    setNotice(
      `Approved ${u.name} (${u.username}) for Barangay ${u.barangay}. They can now sign in.`
    )
  }

  const handleConfirmApprove = () => {
    if (!approveTarget) return
    approveUser(approveTarget.id, { replaceExistingInBarangay: replaceExisting })
    setNotice(
      `Approved ${approveTarget.name} for Barangay ${approveTarget.barangay}${
        replaceExisting ? ' and deactivated the previous SK Chairperson' : ''
      }.`
    )
    setApproveTarget(null)
  }

  const handleConfirmReject = (e) => {
    e.preventDefault()
    if (!rejectTarget) return
    rejectUser(rejectTarget.id, rejectReason)
    setNotice(`Rejected SK registration for ${rejectTarget.name}.`)
    setRejectTarget(null)
    setRejectReason('')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="User Management"
        description="Approve or reject SK Chairperson registrations and manage all staff accounts."
        actions={
          <Button onClick={openAddModal}>
            <Plus className="h-4 w-4" />
            <span>Add user</span>
          </Button>
        }
      />

      {notice && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{notice}</span>
          </span>
          <button
            type="button"
            onClick={() => setNotice('')}
            className="underline underline-offset-2 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Tabs: Pending Approvals vs All Users */}
      <div className="inline-flex rounded-full border border-border bg-card p-1 shadow-xs">
        <button
          type="button"
          onClick={() => setActiveTab('pending')}
          className={cn(
            'inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer',
            activeTab === 'pending'
              ? 'bg-primary text-primary-foreground'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          <span>Pending Approvals</span>
          {pendingUsers.length > 0 && (
            <span
              className={cn(
                'rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums',
                activeTab === 'pending'
                  ? 'bg-white/20 text-white'
                  : 'bg-amber-100 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300'
              )}
            >
              {pendingUsers.length}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('all')}
          className={cn(
            'inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer',
            activeTab === 'all'
              ? 'bg-primary text-primary-foreground'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          <span>All Users</span>
          <span
            className={cn(
              'rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums',
              activeTab === 'all'
                ? 'bg-white/20 text-white'
                : 'bg-secondary text-muted-foreground'
            )}
          >
            {users.length}
          </span>
        </button>
      </div>

      {activeTab === 'pending' ? (
        <Skeleton
          name="admin-pending-approvals"
          loading={loading}
          fallback={<SkeletonFallback rows={4} />}
        >
          <Card>
            <CardHeader>
              <CardTitle>Pending SK Chairperson registrations</CardTitle>
              <CardDescription>
                Verify the applicant&apos;s barangay assignment before approving access
              </CardDescription>
            </CardHeader>
            <CardContent className="px-0 pb-2">
              {pendingUsers.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-14 text-center">
                  <CheckCircle2 className="h-8 w-8 text-primary" />
                  <p className="mt-2 text-sm font-semibold text-foreground">
                    No pending SK registrations
                  </p>
                  <p className="text-xs text-muted-foreground">
                    New SK Chairperson sign-ups will appear here for approval.
                  </p>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Applicant</TableHead>
                      <TableHead>Username</TableHead>
                      <TableHead>Requested Barangay</TableHead>
                      <TableHead>Submitted</TableHead>
                      <TableHead className="text-right">Decision</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pendingUsers.map((u) => (
                      <TableRow key={u.id}>
                        <TableCell>
                          <p className="font-medium text-foreground">{u.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {u.email || '—'}
                          </p>
                        </TableCell>
                        <TableCell className="font-mono text-xs text-muted-foreground">
                          {u.username}
                        </TableCell>
                        <TableCell>
                          <Badge variant="default">Barangay {u.barangay}</Badge>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {u.createdAt || 'Just now'}
                          </span>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="inline-flex items-center gap-2">
                            <Button
                              size="sm"
                              variant="softDestructive"
                              onClick={() => {
                                setRejectTarget(u)
                                setRejectReason('')
                              }}
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              <span>Reject</span>
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => handleTriggerApprove(u)}
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Approve</span>
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </Skeleton>
      ) : (
        <>
          {/* Search & Filters */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-full sm:max-w-xs">
              <Search className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search name, username, or barangay..."
                className="pl-10 rounded-full"
              />
            </div>
            <div className="w-full sm:w-52">
              <Select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="rounded-full"
              >
                <option value="All">All roles</option>
                {ROLE_OPTIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </Select>
            </div>
            <div className="w-full sm:w-48">
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-full"
              >
                <option value="All">All statuses</option>
                <option value="Active">Active</option>
                <option value="Pending Approval">Pending Approval</option>
                <option value="Rejected">Rejected</option>
                <option value="Inactive">Inactive</option>
              </Select>
            </div>
          </div>

          {/* All Users Table */}
          <Skeleton
            name="admin-users-table"
            loading={loading}
            fallback={<SkeletonFallback rows={5} />}
          >
            <Card>
              <CardHeader className="flex-row flex-wrap items-center justify-between gap-2 space-y-0">
                <div>
                  <CardTitle>All user accounts</CardTitle>
                  <CardDescription>
                    Deactivating a user blocks sign-in while preserving historical audit entries
                  </CardDescription>
                </div>
                <Badge variant="secondary">{filteredUsers.length} accounts</Badge>
              </CardHeader>
              <CardContent className="px-0 pb-2">
                {filteredUsers.length === 0 ? (
                  <div className="py-12 text-center text-sm text-muted-foreground">
                    No user accounts match your current filters.
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Username</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Office / Barangay</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredUsers.map((u) => (
                        <TableRow key={u.id}>
                          <TableCell className="font-medium text-foreground">
                            {u.name}
                          </TableCell>
                          <TableCell className="font-mono text-xs text-muted-foreground">
                            {u.username}
                          </TableCell>
                          <TableCell>
                            <Badge variant="default">{u.role}</Badge>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {u.office}
                          </TableCell>
                          <TableCell>
                            <Badge variant={STATUS_BADGE[u.status] || 'secondary'}>
                              {u.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="inline-flex items-center gap-2">
                              {u.status === 'Pending Approval' ? (
                                <Button
                                  size="sm"
                                  onClick={() => handleTriggerApprove(u)}
                                >
                                  Approve
                                </Button>
                              ) : (
                                <>
                                  {u.status === 'Active' && (
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => handleGenerateResetCode(u)}
                                      title="Generate 15-min password reset code"
                                    >
                                      <KeyRound className="h-3.5 w-3.5" />
                                      <span>Reset code</span>
                                    </Button>
                                  )}
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => openEditModal(u)}
                                  >
                                    <Pencil className="h-3.5 w-3.5" />
                                    <span>Edit</span>
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant={
                                      u.status === 'Active'
                                        ? 'softDestructive'
                                        : 'secondary'
                                    }
                                    onClick={() => toggleUserStatus(u.id)}
                                  >
                                    {u.status === 'Active' ? 'Disable' : 'Enable'}
                                  </Button>
                                </>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </Skeleton>
        </>
      )}

      {/* Issued 6-digit Password Reset Code Modal */}
      <Dialog
        open={!!issuedCodeInfo}
        onClose={() => setIssuedCodeInfo(null)}
        title="One-time password reset code"
        description={
          issuedCodeInfo
            ? `Share this code securely with ${issuedCodeInfo.name} (@${issuedCodeInfo.username}).`
            : ''
        }
        footer={
          <Button onClick={() => setIssuedCodeInfo(null)}>Done</Button>
        }
      >
        {issuedCodeInfo && (
          <div className="space-y-3 text-center">
            <div className="rounded-2xl border border-border bg-secondary/55 py-5">
              <p className="font-mono text-3xl font-bold tracking-[0.35em] text-primary">
                {issuedCodeInfo.code}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                Valid for {issuedCodeInfo.minutes} minutes · Single use only
              </p>
            </div>
            <p className="text-xs text-muted-foreground">
              The user can enter this code at <code className="text-foreground">/reset-password</code> to set a new password.
            </p>
          </div>
        )}
      </Dialog>

      {/* Duplicate Barangay SK Warning Modal */}
      <Dialog
        open={!!approveTarget}
        onClose={() => setApproveTarget(null)}
        title="Existing active SK Chairperson detected"
        description={
          approveTarget
            ? `Barangay ${approveTarget.barangay} already has an active SK Chairperson.`
            : ''
        }
        footer={
          <>
            <Button variant="outline" onClick={() => setApproveTarget(null)}>
              Cancel
            </Button>
            <Button onClick={handleConfirmApprove}>Confirm Approval</Button>
          </>
        }
      >
        {approveTarget && (
          <div className="space-y-4 text-xs">
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                <strong>{existingSkForTarget?.name}</strong> (
                <code>{existingSkForTarget?.username}</code>) is currently active for{' '}
                <strong>Barangay {approveTarget.barangay}</strong>.
              </span>
            </div>
            <label className="flex items-start gap-2.5 text-muted-foreground cursor-pointer">
              <input
                type="checkbox"
                checked={replaceExisting}
                onChange={(e) => setReplaceExisting(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded accent-primary"
              />
              <span>
                Deactivate the previous SK Chairperson account when approving{' '}
                <strong className="text-foreground">{approveTarget.name}</strong> (recommended)
              </span>
            </label>
          </div>
        )}
      </Dialog>

      {/* Reject Registration Modal */}
      <Dialog
        open={!!rejectTarget}
        onClose={() => setRejectTarget(null)}
        title="Reject SK registration"
        description={
          rejectTarget
            ? `Rejecting ${rejectTarget.name} (Barangay ${rejectTarget.barangay}) blocks sign-in and shows your reason.`
            : ''
        }
      >
        <form onSubmit={handleConfirmReject} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="reject-reason">Reason for rejection *</Label>
            <Textarea
              id="reject-reason"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="e.g., Unable to verify official SK Chairperson appointment for this barangay."
              required
            />
          </div>
          <div className="flex justify-end gap-2 border-t border-border pt-3">
            <Button variant="outline" onClick={() => setRejectTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="destructive">
              Confirm Rejection
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Add / Edit User Modal */}
      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingUser ? 'Edit user account' : 'Add user account'}
        description="Assign role and office or barangay access for this account."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="admin-user-name">Full name *</Label>
            <Input
              id="admin-user-name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g., SK Chairperson · Dalacutan"
              required
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="admin-user-username">Username *</Label>
            <Input
              id="admin-user-username"
              value={form.username}
              onChange={(e) => setForm({ ...form, username: e.target.value })}
              placeholder="e.g., sk.dalacutan"
              required
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="admin-user-role">Role *</Label>
              <Select
                id="admin-user-role"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              >
                {ROLE_OPTIONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </Select>
            </div>
            {form.role === 'SK Chairperson' ? (
              <div className="space-y-1.5">
                <Label htmlFor="admin-user-brgy">Barangay *</Label>
                <Select
                  id="admin-user-brgy"
                  value={form.barangay}
                  onChange={(e) => setForm({ ...form, barangay: e.target.value })}
                >
                  {barangays.map((b) => (
                    <option key={b.id} value={b.name}>
                      Barangay {b.name}
                    </option>
                  ))}
                </Select>
              </div>
            ) : (
              <div className="space-y-1.5">
                <Label htmlFor="admin-user-office">Office</Label>
                <Input
                  id="admin-user-office"
                  value={form.office}
                  onChange={(e) => setForm({ ...form, office: e.target.value })}
                  placeholder="e.g., LGU Planning Office"
                />
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 border-t border-border pt-4">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {editingUser ? 'Save changes' : 'Create account'}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  )
}
