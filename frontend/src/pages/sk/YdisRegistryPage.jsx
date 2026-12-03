import { useMemo, useState } from 'react'
import { Skeleton } from 'boneyard-js/react'
import {
  CheckCircle2,
  Download,
  Eye,
  FileSpreadsheet,
  Lock,
  Pencil,
  Plus,
  Search,
  ShieldCheck,
} from 'lucide-react'
import { useInitialLoading } from '@/hooks/useInitialLoading'
import { SkeletonFallback } from '@/components/common/SkeletonFallback'
import { YouthExcelImportModal } from '@/components/ydis/YouthExcelImportModal'
import { downloadYouthExcelTemplate } from '@/utils/youthExcel'
import { useAuth } from '@/context/AuthContext'
import { useAppData } from '@/context/AppDataContext'
import { PERMISSIONS } from '@/constants/roles'
import {
  EDUCATION_LEVELS,
  EMPLOYMENT_STATUSES,
  INTEREST_TAG_OPTIONS,
  NYC_CLASSIFICATIONS,
  SKILL_TAG_OPTIONS,
} from '@/constants/domain'
import { Badge } from '@/components/ui/badge'
import { PageHeader } from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog } from '@/components/ui/dialog'
import { Input, Label, Select } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'

function calculateAge(birthdate) {
  if (!birthdate) return ''
  const dob = new Date(birthdate)
  if (Number.isNaN(dob.getTime())) return ''
  const today = new Date()
  let age = today.getFullYear() - dob.getFullYear()
  const m = today.getMonth() - dob.getMonth()
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--
  return age
}

const EMPTY_FORM = {
  fullName: '',
  birthdate: '2006-05-18',
  sex: 'Female',
  civilStatus: 'Single',
  barangay: 'Poblacion',
  contactNumber: '',
  email: '',
  education: 'College Level',
  employment: 'Student',
  skills: ['Digital literacy'],
  interests: ['Community service'],
  classification: 'In-School Youth',
  consent: false,
}

export function YdisRegistryPage() {
  const { user } = useAuth()
  const {
    youthRecords,
    barangays,
    addYouthRecord,
    addYouthRecordsBulk,
    updateYouthRecord,
  } = useAppData()

  // Strict RBAC: ONLY SK Chairpersons encode/edit youth data
  const canEncode = PERMISSIONS.canEncodeYouth(user?.role)

  const [formModalOpen, setFormModalOpen] = useState(false)
  const [importModalOpen, setImportModalOpen] = useState(false)
  const [form, setForm] = useState({
    ...EMPTY_FORM,
    barangay: user?.barangay || 'Poblacion',
  })
  const [editingId, setEditingId] = useState(null)
  const [formError, setFormError] = useState('')
  const [savedNotice, setSavedNotice] = useState('')
  const [search, setSearch] = useState('')
  const [classFilter, setClassFilter] = useState('All')
  const [viewRecord, setViewRecord] = useState(null)
  const loading = useInitialLoading(350)

  const computedAge = calculateAge(form.birthdate)

  const scopedRecords = useMemo(() => {
    const base =
      canEncode && user?.barangay
        ? youthRecords.filter((r) => r.barangay === user.barangay)
        : youthRecords

    return base.filter((r) => {
      const matchesClass = classFilter === 'All' || r.classification === classFilter
      const q = search.trim().toLowerCase()
      const matchesQuery =
        !q ||
        r.fullName.toLowerCase().includes(q) ||
        r.id.toLowerCase().includes(q) ||
        r.barangay.toLowerCase().includes(q) ||
        r.classification.toLowerCase().includes(q)
      return matchesClass && matchesQuery
    })
  }, [youthRecords, canEncode, user, search, classFilter])

  const toggleTag = (field, tag) => {
    setForm((prev) => ({
      ...prev,
      [field]: prev[field].includes(tag)
        ? prev[field].filter((t) => t !== tag)
        : [...prev[field], tag],
    }))
  }

  const openCreateModal = () => {
    setEditingId(null)
    setForm({ ...EMPTY_FORM, barangay: user?.barangay || 'Poblacion' })
    setFormError('')
    setFormModalOpen(true)
  }

  const openEditModal = (rec) => {
    setEditingId(rec.id)
    setForm({ ...rec, consent: true })
    setFormError('')
    setFormModalOpen(true)
  }

  const closeFormModal = () => {
    setFormModalOpen(false)
    setEditingId(null)
    setFormError('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setFormError('')

    if (!form.fullName.trim()) {
      setFormError('Full name is required.')
      return
    }
    if (computedAge < 15 || computedAge > 30) {
      setFormError('YDIS covers youth aged 15 to 30 under RA 10742.')
      return
    }
    if (!form.consent) {
      setFormError('Data Privacy Act (RA 10173) consent must be checked before saving.')
      return
    }

    const payload = {
      fullName: form.fullName.trim(),
      birthdate: form.birthdate,
      age: computedAge,
      sex: form.sex,
      civilStatus: form.civilStatus,
      barangay: user?.barangay || form.barangay,
      contactNumber: form.contactNumber.trim() || '0900 000 0000',
      email: form.email.trim() || 'youth@example.test',
      education: form.education,
      employment: form.employment,
      skills: form.skills,
      interests: form.interests,
      classification: form.classification,
    }

    if (editingId) {
      updateYouthRecord(editingId, payload)
      setSavedNotice(`Updated youth record ${editingId}.`)
    } else {
      const created = addYouthRecord(payload)
      setSavedNotice(`Saved youth record ${created.id} for ${created.fullName}.`)
    }
    closeFormModal()
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="YDIS Youth Registry"
        description="Manage youth records aged 15–30 across the 15 barangays of Cabanglasan."
        actions={
          canEncode && (
            <>
              <Button
                variant="outline"
                onClick={() => downloadYouthExcelTemplate(user?.barangay || 'Poblacion')}
              >
                <Download className="h-4 w-4" />
                <span>Excel template</span>
              </Button>
              <Button variant="secondary" onClick={() => setImportModalOpen(true)}>
                <FileSpreadsheet className="h-4 w-4" />
                <span>Import Excel</span>
              </Button>
              <Button onClick={openCreateModal}>
                <Plus className="h-4 w-4" />
                <span>Add youth data</span>
              </Button>
            </>
          )
        }
      />

      <YouthExcelImportModal
        open={importModalOpen}
        onClose={() => setImportModalOpen(false)}
        barangay={user?.barangay || 'Poblacion'}
        onImport={(rows) => {
          const created = addYouthRecordsBulk(rows)
          setSavedNotice(
            `Imported ${created.length} youth record(s) from Excel for Barangay ${user?.barangay || 'Poblacion'}.`
          )
        }}
      />

      {!canEncode && (
        <div className="flex items-start gap-3 rounded-2xl border border-border bg-secondary/60 p-4 text-xs text-muted-foreground">
          <Lock className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <div>
            <p className="font-semibold text-foreground">Read-only LYDO view</p>
            <p className="mt-0.5">
              Youth registration and editing are restricted to Sangguniang Kabataan (SK)
              Chairpersons for their respective barangays.
            </p>
          </div>
        </div>
      )}

      {savedNotice && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{savedNotice}</span>
          </span>
          <button
            type="button"
            onClick={() => setSavedNotice('')}
            className="text-xs underline underline-offset-2 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Top Toolbar: Search & Filter */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, ID, or barangay..."
            className="pl-10 rounded-full"
          />
        </div>
        <div className="w-full sm:w-56">
          <Select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="rounded-full"
          >
            <option value="All">All NYC classifications</option>
            {NYC_CLASSIFICATIONS.map((cls) => (
              <option key={cls} value={cls}>
                {cls}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {/* Youth Records Table (Main Content) */}
      <Skeleton
        name="ydis-youth-table"
        loading={loading}
        fallback={<SkeletonFallback rows={5} />}
      >
        <Card>
        <CardHeader className="flex-row flex-wrap items-center justify-between gap-2 space-y-0">
          <div>
            <CardTitle>Youth records</CardTitle>
            <CardDescription>
              {canEncode
                ? `Showing ${scopedRecords.length} encoded youth record(s) for Barangay ${user?.barangay}`
                : `Showing ${scopedRecords.length} municipal youth record(s) (read-only)`}
            </CardDescription>
          </div>
          <Badge variant="secondary">{scopedRecords.length} records</Badge>
        </CardHeader>
        <CardContent className="px-0 pb-2">
          {scopedRecords.length === 0 ? (
            <div className="py-14 text-center text-sm text-muted-foreground">
              No youth records match your current search or filter.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Youth ID</TableHead>
                  <TableHead>Full name</TableHead>
                  <TableHead>Age</TableHead>
                  <TableHead>Sex</TableHead>
                  <TableHead>Barangay</TableHead>
                  <TableHead>Education</TableHead>
                  <TableHead>NYC classification</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {scopedRecords.map((rec) => (
                  <TableRow key={rec.id}>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {rec.id}
                    </TableCell>
                    <TableCell className="font-medium text-foreground">
                      {rec.fullName}
                    </TableCell>
                    <TableCell className="tabular-nums">{rec.age}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">{rec.sex}</TableCell>
                    <TableCell>{rec.barangay}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {rec.education}
                    </TableCell>
                    <TableCell>
                      <Badge variant="default">{rec.classification}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setViewRecord(rec)}
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>View</span>
                        </Button>
                        {canEncode && (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => openEditModal(rec)}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            <span>Edit</span>
                          </Button>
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

      {/* Encode / Edit Youth Data Modal (SK Chairperson only) */}
      <Dialog
        open={formModalOpen}
        onClose={closeFormModal}
        title={
          editingId
            ? `Edit youth record (${editingId})`
            : 'Encode youth data (Ages 15–30)'
        }
        description={`SK Chairperson encoding · Barangay ${user?.barangay || form.barangay}`}
        className="max-w-3xl max-h-[90vh] overflow-y-auto"
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="youth-name">Full name *</Label>
              <Input
                id="youth-name"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="e.g., Alex Sample"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="youth-dob">Birthdate *</Label>
              <Input
                id="youth-dob"
                type="date"
                value={form.birthdate}
                onChange={(e) => setForm({ ...form, birthdate: e.target.value })}
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label>Age (auto-calculated)</Label>
              <Input value={computedAge ? `${computedAge} years old` : ''} disabled />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="youth-sex">Sex *</Label>
              <Select
                id="youth-sex"
                value={form.sex}
                onChange={(e) => setForm({ ...form, sex: e.target.value })}
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Prefer not to disclose">Prefer not to disclose</option>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="youth-civil">Civil status *</Label>
              <Select
                id="youth-civil"
                value={form.civilStatus}
                onChange={(e) => setForm({ ...form, civilStatus: e.target.value })}
              >
                <option value="Single">Single</option>
                <option value="Married">Married</option>
                <option value="Widowed">Widowed</option>
                <option value="Separated">Separated</option>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="youth-brgy">Barangay *</Label>
              <Select
                id="youth-brgy"
                value={user?.barangay || form.barangay}
                disabled={!!user?.barangay}
                onChange={(e) => setForm({ ...form, barangay: e.target.value })}
              >
                {barangays.map((b) => (
                  <option key={b.id} value={b.name}>
                    {b.name}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="youth-contact">Contact number</Label>
              <Input
                id="youth-contact"
                value={form.contactNumber}
                onChange={(e) => setForm({ ...form, contactNumber: e.target.value })}
                placeholder="0900 000 0000"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="youth-email">Email address</Label>
              <Input
                id="youth-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="sample@example.test"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="youth-edu">Educational attainment *</Label>
              <Select
                id="youth-edu"
                value={form.education}
                onChange={(e) => setForm({ ...form, education: e.target.value })}
              >
                {EDUCATION_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="youth-emp">Employment status *</Label>
              <Select
                id="youth-emp"
                value={form.employment}
                onChange={(e) => setForm({ ...form, employment: e.target.value })}
              >
                {EMPLOYMENT_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="grid gap-4 border-t border-border pt-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label>Skills (select tags)</Label>
              <div className="flex flex-wrap gap-1.5">
                {SKILL_TAG_OPTIONS.map((tag) => {
                  const active = form.skills.includes(tag)
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag('skills', tag)}
                      className={cn(
                        'rounded-full border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer',
                        active
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border bg-secondary/60 text-muted-foreground hover:text-foreground'
                      )}
                    >
                      {tag}
                    </button>
                  )
                })}
              </div>
            </div>
            <div className="space-y-2">
              <Label>Interests (select tags)</Label>
              <div className="flex flex-wrap gap-1.5">
                {INTEREST_TAG_OPTIONS.map((tag) => {
                  const active = form.interests.includes(tag)
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag('interests', tag)}
                      className={cn(
                        'rounded-full border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer',
                        active
                          ? 'border-primary bg-primary text-primary-foreground'
                          : 'border-border bg-secondary/60 text-muted-foreground hover:text-foreground'
                      )}
                    >
                      {tag}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          <div className="space-y-2 border-t border-border pt-4">
            <Label>Primary NYC youth classification *</Label>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {NYC_CLASSIFICATIONS.map((cls) => (
                <label
                  key={cls}
                  className={cn(
                    'flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-colors cursor-pointer',
                    form.classification === cls
                      ? 'border-primary bg-accent/60 text-foreground'
                      : 'border-border bg-card text-muted-foreground hover:border-primary/40'
                  )}
                >
                  <input
                    type="radio"
                    name="nyc-classification"
                    checked={form.classification === cls}
                    onChange={() => setForm({ ...form, classification: cls })}
                    className="accent-primary"
                  />
                  <span>{cls}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-secondary/45 p-3.5">
            <label className="flex items-start gap-2.5 text-xs text-muted-foreground cursor-pointer">
              <input
                type="checkbox"
                checked={form.consent}
                onChange={(e) => setForm({ ...form, consent: e.target.checked })}
                className="mt-0.5 h-4 w-4 rounded accent-primary"
              />
              <span>
                <strong className="text-foreground">
                  Data Privacy Act (Republic Act No. 10173):
                </strong>{' '}
                I confirm informed consent for collecting and processing this youth
                profile strictly for LYDO youth development planning and statistics.
              </span>
            </label>
          </div>

          {formError && (
            <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
              {formError}
            </p>
          )}

          <div className="flex items-center justify-end gap-2.5 border-t border-border pt-4">
            <Button variant="outline" onClick={closeFormModal}>
              Cancel
            </Button>
            <Button type="submit">
              <ShieldCheck className="h-4 w-4" />
              <span>{editingId ? 'Update youth record' : 'Save youth record'}</span>
            </Button>
          </div>
        </form>
      </Dialog>

      {/* View Record Modal */}
      <Dialog
        open={!!viewRecord}
        onClose={() => setViewRecord(null)}
        title={viewRecord?.fullName}
        description={viewRecord ? `${viewRecord.id} · Barangay ${viewRecord.barangay}` : ''}
        footer={
          <Button variant="outline" onClick={() => setViewRecord(null)}>
            Close
          </Button>
        }
      >
        {viewRecord && (
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <p className="text-muted-foreground">Age / Sex</p>
              <p className="font-medium text-foreground">
                {viewRecord.age} · {viewRecord.sex}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Civil status</p>
              <p className="font-medium text-foreground">{viewRecord.civilStatus}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Classification</p>
              <p className="font-medium text-foreground">{viewRecord.classification}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Education</p>
              <p className="font-medium text-foreground">{viewRecord.education}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Employment</p>
              <p className="font-medium text-foreground">{viewRecord.employment}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Contact</p>
              <p className="font-medium text-foreground">{viewRecord.contactNumber}</p>
            </div>
            <div className="col-span-2">
              <p className="text-muted-foreground">Skills & Interests</p>
              <p className="font-medium text-foreground">
                {[...(viewRecord.skills || []), ...(viewRecord.interests || [])].join(', ') || '—'}
              </p>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  )
}
