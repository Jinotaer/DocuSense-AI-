import { useMemo, useState } from 'react'
import { Skeleton } from 'boneyard-js/react'
import { CheckCircle2, MapPin, Pencil, Plus, Search } from 'lucide-react'
import { useAppData } from '@/context/AppDataContext'
import { useInitialLoading } from '@/hooks/useInitialLoading'
import { PageHeader } from '@/components/common/PageHeader'
import { SkeletonFallback } from '@/components/common/SkeletonFallback'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog } from '@/components/ui/dialog'
import { Input, Label } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export function BarangayManagementPage() {
  const {
    barangays,
    users,
    youthRecords,
    addBarangay,
    renameBarangay,
    toggleBarangayStatus,
  } = useAppData()
  const loading = useInitialLoading(320)

  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingBrgy, setEditingBrgy] = useState(null)
  const [nameInput, setNameInput] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const filteredBarangays = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return barangays
    return barangays.filter((b) => b.name.toLowerCase().includes(q))
  }, [barangays, search])

  const openAdd = () => {
    setEditingBrgy(null)
    setNameInput('')
    setError('')
    setModalOpen(true)
  }

  const openRename = (brgy) => {
    setEditingBrgy(brgy)
    setNameInput(brgy.name)
    setError('')
    setModalOpen(true)
  }

  const handleSave = (e) => {
    e.preventDefault()
    setError('')
    if (!nameInput.trim()) {
      setError('Barangay name is required.')
      return
    }

    const res = editingBrgy
      ? renameBarangay(editingBrgy.id, nameInput)
      : addBarangay(nameInput)

    if (!res.ok) {
      setError(res.error)
      return
    }

    setNotice(
      editingBrgy
        ? `Renamed barangay to "${nameInput.trim()}".`
        : `Created Barangay "${nameInput.trim()}" — now available for SK registration.`
    )
    setModalOpen(false)
    setEditingBrgy(null)
    setNameInput('')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Barangay Directory"
        description="Create and manage barangays available for SK Chairperson registration and YDIS reporting."
        actions={
          <Button onClick={openAdd}>
            <Plus className="h-4 w-4" />
            <span>Add barangay</span>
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

      {/* Search */}
      <div className="relative w-full sm:max-w-xs">
        <Search className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search barangays..."
          className="pl-10 rounded-full"
        />
      </div>

      <Skeleton
        name="admin-barangays-table"
        loading={loading}
        fallback={<SkeletonFallback rows={6} />}
      >
        <Card>
          <CardHeader className="flex-row flex-wrap items-center justify-between gap-2 space-y-0">
            <div>
              <CardTitle>Registered barangays</CardTitle>
              <CardDescription>
                Only Active barangays appear in the SK Chairperson registration dropdown
              </CardDescription>
            </div>
            <Badge variant="secondary">{filteredBarangays.length} barangays</Badge>
          </CardHeader>
          <CardContent className="px-0 pb-2">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Barangay</TableHead>
                  <TableHead>Assigned SK Chairperson</TableHead>
                  <TableHead>Pending requests</TableHead>
                  <TableHead>Youth encoded</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBarangays.map((brgy) => {
                  const activeSk = users.find(
                    (u) =>
                      u.role === 'SK Chairperson' &&
                      u.barangay === brgy.name &&
                      u.status === 'Active'
                  )
                  const pendingSk = users.filter(
                    (u) =>
                      u.role === 'SK Chairperson' &&
                      u.barangay === brgy.name &&
                      u.status === 'Pending Approval'
                  ).length
                  const youthCount = youthRecords.filter(
                    (y) => y.barangay === brgy.name
                  ).length

                  return (
                    <TableRow key={brgy.id}>
                      <TableCell>
                        <div className="flex items-center gap-2.5 font-medium text-foreground">
                          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-accent text-primary">
                            <MapPin className="h-3.5 w-3.5" />
                          </span>
                          <span>Barangay {brgy.name}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-xs">
                        {activeSk ? (
                          <span className="font-medium text-foreground">
                            {activeSk.name}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">Unassigned</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {pendingSk > 0 ? (
                          <Badge variant="warning">{pendingSk} pending</Badge>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className="tabular-nums text-xs text-muted-foreground">
                        {youthCount}
                      </TableCell>
                      <TableCell>
                        <Badge variant={brgy.status === 'Active' ? 'success' : 'danger'}>
                          {brgy.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => openRename(brgy)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            <span>Rename</span>
                          </Button>
                          <Button
                            size="sm"
                            variant={
                              brgy.status === 'Active' ? 'softDestructive' : 'secondary'
                            }
                            onClick={() => toggleBarangayStatus(brgy.id)}
                          >
                            {brgy.status === 'Active' ? 'Disable' : 'Enable'}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </Skeleton>

      <Dialog
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingBrgy ? 'Rename barangay' : 'Add new barangay'}
        description="Active barangays immediately appear in SK Chairperson registration and YDIS filters."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="brgy-name">Barangay name *</Label>
            <Input
              id="brgy-name"
              value={nameInput}
              onChange={(e) => {
                setNameInput(e.target.value)
                setError('')
              }}
              placeholder="e.g., San Isidro"
              required
            />
          </div>
          {error && (
            <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-2 border-t border-border pt-4">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {editingBrgy ? 'Save name' : 'Create barangay'}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  )
}
