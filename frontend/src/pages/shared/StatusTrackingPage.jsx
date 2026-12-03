import { useMemo, useState } from 'react'
import { Skeleton } from 'boneyard-js/react'
import { CheckCircle2, Clock, GitCommitHorizontal, Plus, Search } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useAppData } from '@/context/AppDataContext'
import { PERMISSIONS, ROLES } from '@/constants/roles'
import { useInitialLoading } from '@/hooks/useInitialLoading'
import { SkeletonFallback } from '@/components/common/SkeletonFallback'
import { StatusBadge, UrgencyBadge } from '@/components/common/StatusIndicators'
import { PageHeader } from '@/components/common/PageHeader'
import { UploadDocumentModal } from '@/components/documents/UploadDocumentModal'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog } from '@/components/ui/dialog'
import { Input, Select } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'

export function StatusTrackingPage() {
  const { user } = useAuth()
  const { documents } = useAppData()
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [uploadOpen, setUploadOpen] = useState(false)
  const [timelineDocId, setTimelineDocId] = useState(null)
  const loading = useInitialLoading(350)

  // Role-filtered view
  const scopedDocs = useMemo(() => {
    if (user?.role === ROLES.SK_CHAIRPERSON && user?.barangay) {
      return documents.filter((d) => d.barangay === user.barangay)
    }
    if (user?.role === ROLES.PLANNING_OFFICE) {
      return documents.filter((d) => d.routedOffices.includes('LGU Planning Office'))
    }
    return documents
  }, [documents, user])

  const filteredDocs = useMemo(() => {
    return scopedDocs.filter((doc) => {
      const matchesStatus = statusFilter === 'All' || doc.status === statusFilter
      const q = query.trim().toLowerCase()
      const matchesQuery =
        !q ||
        doc.filename.toLowerCase().includes(q) ||
        doc.id.toLowerCase().includes(q) ||
        doc.barangay.toLowerCase().includes(q)
      return matchesStatus && matchesQuery
    })
  }, [scopedDocs, statusFilter, query])

  const timelineDoc = documents.find((d) => d.id === timelineDocId) || null
  const canUpload = PERMISSIONS.canUploadDocument(user?.role)
  const isSk = user?.role === ROLES.SK_CHAIRPERSON

  return (
    <div className="space-y-6">
      <PageHeader
        title={isSk ? 'My Submissions' : 'Document Status Tracking'}
        description={
          isSk
            ? 'Upload SK plans or youth organization documents and track their live movement.'
            : 'Track every submission from upload through verification, routing, and office receipt.'
        }
        actions={
          canUpload && (
            <Button onClick={() => setUploadOpen(true)}>
              <Plus className="h-4 w-4" />
              <span>Upload document</span>
            </Button>
          )
        }
      />

      <UploadDocumentModal
        open={uploadOpen}
        onClose={() => setUploadOpen(false)}
      />

      {/* Filter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-md">
          <Search className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by filename, reference ID, or barangay..."
            className="pl-10 rounded-full"
          />
        </div>
        <div className="w-full sm:w-52">
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-full"
          >
            <option value="All">All statuses</option>
            <option value="Pending Verification">Pending Verification</option>
            <option value="Verified">Verified</option>
            <option value="Routed">Routed</option>
            <option value="Received">Received</option>
            <option value="Flagged (Other)">Flagged (Other)</option>
          </Select>
        </div>
      </div>

      {/* Documents Table */}
      <Skeleton
        name="status-tracking-table"
        loading={loading}
        fallback={<SkeletonFallback rows={5} />}
      >
        <Card>
          <CardHeader className="flex-row flex-wrap items-center justify-between gap-2 space-y-0">
            <div>
              <CardTitle>Document status registry</CardTitle>
              <CardDescription>
                Use the Timeline action on any document to inspect its step-by-step movement
              </CardDescription>
            </div>
            <Badge variant="secondary">{filteredDocs.length} documents</Badge>
          </CardHeader>
          <CardContent className="px-0 pb-2">
            {filteredDocs.length === 0 ? (
              <div className="py-12 text-center text-sm text-muted-foreground">
                No matching documents found for your workspace permissions.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Document</TableHead>
                    <TableHead>Barangay</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Urgency</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Routed offices</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDocs.map((doc) => (
                    <TableRow key={doc.id}>
                      <TableCell>
                        <p className="font-medium text-foreground">{doc.filename}</p>
                        <p className="text-xs text-muted-foreground">{doc.id}</p>
                      </TableCell>
                      <TableCell>{doc.barangay}</TableCell>
                      <TableCell>{doc.verifiedCategory}</TableCell>
                      <TableCell>
                        <UrgencyBadge urgency={doc.verifiedUrgency} />
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={doc.status} />
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {doc.routedOffices.length > 0
                          ? doc.routedOffices.join(', ')
                          : 'Awaiting routing'}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => setTimelineDocId(doc.id)}
                        >
                          <GitCommitHorizontal className="h-3.5 w-3.5" />
                          <span>Timeline</span>
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </Skeleton>

      {/* Movement Timeline Modal */}
      <Dialog
        open={!!timelineDoc}
        onClose={() => setTimelineDocId(null)}
        title={timelineDoc ? `${timelineDoc.filename}` : 'Movement timeline'}
        description={
          timelineDoc
            ? `${timelineDoc.id} · Barangay ${timelineDoc.barangay} · Step-by-step movement timeline`
            : ''
        }
        className="max-w-2xl"
        footer={
          <Button variant="outline" onClick={() => setTimelineDocId(null)}>
            Close
          </Button>
        }
      >
        {timelineDoc && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="default">{timelineDoc.verifiedCategory}</Badge>
              <UrgencyBadge urgency={timelineDoc.verifiedUrgency} />
              <StatusBadge status={timelineDoc.status} />
            </div>

            <div className="space-y-2.5">
              {timelineDoc.timeline.map((item, idx) => (
                <div
                  key={item.step}
                  className={cn(
                    'flex items-center justify-between gap-4 rounded-xl border px-4 py-3 transition-colors',
                    item.done
                      ? 'border-primary/35 bg-accent/35'
                      : 'border-border bg-secondary/30'
                  )}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={cn(
                        'flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                        item.done
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-secondary text-muted-foreground'
                      )}
                    >
                      {item.done ? (
                        <CheckCircle2 className="h-4 w-4" />
                      ) : (
                        idx + 1
                      )}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-foreground">{item.step}</p>
                      <p className="text-xs text-muted-foreground">{item.actor}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground tabular-nums">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{item.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Dialog>
    </div>
  )
}
