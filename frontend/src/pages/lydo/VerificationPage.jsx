import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Skeleton } from 'boneyard-js/react'
import {
  CheckCircle2,
  Eye,
  FileCheck2,
  Search,
} from 'lucide-react'
import { useAppData } from '@/context/AppDataContext'
import { useAuth } from '@/context/AuthContext'
import { CONFIDENCE_THRESHOLD } from '@/constants/domain'
import { useInitialLoading } from '@/hooks/useInitialLoading'
import { PageHeader } from '@/components/common/PageHeader'
import { SkeletonFallback } from '@/components/common/SkeletonFallback'
import { ConfidenceBar, UrgencyBadge } from '@/components/common/StatusIndicators'
import { VerificationModal } from '@/components/documents/VerificationModal'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'

export function VerificationPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { documents, verifyDocument } = useAppData()
  const loading = useInitialLoading(320)

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all') // all | low_conf | high_urgency
  const [selectedDocId, setSelectedDocId] = useState(null)
  const [notice, setNotice] = useState('')

  const pendingDocs = useMemo(
    () => documents.filter((d) => d.status === 'Pending Verification'),
    [documents]
  )

  const filteredDocs = useMemo(() => {
    const q = search.trim().toLowerCase()
    return pendingDocs.filter((doc) => {
      if (
        filter === 'low_conf' &&
        doc.categoryConfidence >= CONFIDENCE_THRESHOLD &&
        doc.urgencyConfidence >= CONFIDENCE_THRESHOLD
      ) {
        return false
      }
      if (filter === 'high_urgency' && doc.predictedUrgency !== 'High') {
        return false
      }
      if (!q) return true
      return (
        doc.filename.toLowerCase().includes(q) ||
        doc.id.toLowerCase().includes(q) ||
        doc.barangay.toLowerCase().includes(q) ||
        doc.predictedCategory.toLowerCase().includes(q)
      )
    })
  }, [pendingDocs, search, filter])

  // Support both clicking "Review Result" and deep-linking from Dashboard (/verify/:id)
  const activeId = selectedDocId || id || null
  const activeDoc = activeId ? documents.find((d) => d.id === activeId) || null : null

  const handleCloseModal = () => {
    setSelectedDocId(null)
    if (id) {
      navigate('/verify', { replace: true })
    }
  }

  const handleConfirm = (docId, category, urgency) => {
    verifyDocument(
      docId,
      { category, urgency, flaggedAsOther: false },
      user?.name || 'LYDO Officer'
    )
    setSelectedDocId(null)
    navigate(`/route/${docId}`)
  }

  const handleFlagOther = (docId, urgency) => {
    verifyDocument(
      docId,
      { category: 'Other', urgency, flaggedAsOther: true },
      user?.name || 'LYDO Officer'
    )
    setSelectedDocId(null)
    if (id) navigate('/verify', { replace: true })
    setNotice(`Flagged ${docId} as Other and recorded the decision in the Audit Ledger.`)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Verification Queue"
        description="Inspect AI-classified submissions and click Review Result to verify before routing."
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

      {/* Search & Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search filename, ID, or barangay..."
            className="pl-10 rounded-full"
          />
        </div>

        <div className="inline-flex flex-wrap items-center gap-1 rounded-full border border-border bg-card p-1 shadow-xs">
          {[
            { key: 'all', label: 'All pending' },
            { key: 'low_conf', label: `Low confidence (< ${CONFIDENCE_THRESHOLD}%)` },
            { key: 'high_urgency', label: 'High urgency' },
          ].map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setFilter(item.key)}
              className={cn(
                'rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                filter === item.key
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Pending Verification Table */}
      <Skeleton
        name="lydo-verify-queue-table"
        loading={loading}
        fallback={<SkeletonFallback rows={5} />}
      >
        <Card>
          <CardHeader className="flex-row flex-wrap items-center justify-between gap-2 space-y-0">
            <div>
              <CardTitle>Documents awaiting verification</CardTitle>
              <CardDescription>
                Select Review Result to view extracted text, confidence scores, and confirm or correct predictions
              </CardDescription>
            </div>
            <Badge variant="secondary">{filteredDocs.length} shown</Badge>
          </CardHeader>
          <CardContent className="px-0 pb-2">
            {filteredDocs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-14 text-center">
                <FileCheck2 className="h-8 w-8 text-primary" />
                <p className="mt-2 text-sm font-semibold text-foreground">
                  No pending documents match this filter
                </p>
                <p className="text-xs text-muted-foreground">
                  All matching submissions have been verified.
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Document</TableHead>
                    <TableHead>Barangay</TableHead>
                    <TableHead>Predicted category</TableHead>
                    <TableHead>Urgency</TableHead>
                    <TableHead>Confidence</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDocs.map((doc) => {
                    const lowConf =
                      doc.categoryConfidence < CONFIDENCE_THRESHOLD ||
                      doc.urgencyConfidence < CONFIDENCE_THRESHOLD
                    return (
                      <TableRow key={doc.id}>
                        <TableCell>
                          <p className="font-medium text-foreground">{doc.filename}</p>
                          <p className="text-xs text-muted-foreground">
                            {doc.id} · {doc.fileType}
                            {doc.ocrApplied ? ' · OCR' : ''}
                          </p>
                        </TableCell>
                        <TableCell>
                          <p className="font-medium">{doc.barangay}</p>
                          <p className="text-xs text-muted-foreground">SK Chairperson</p>
                        </TableCell>
                        <TableCell className="font-medium">
                          {doc.predictedCategory}
                        </TableCell>
                        <TableCell>
                          <UrgencyBadge urgency={doc.predictedUrgency} />
                        </TableCell>
                        <TableCell>
                          <ConfidenceBar value={doc.categoryConfidence} compact />
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {doc.submittedAt}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            variant={lowConf ? 'softDestructive' : 'secondary'}
                            onClick={() => setSelectedDocId(doc.id)}
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>Review Result</span>
                          </Button>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </Skeleton>

      {/* AI Result & Human Verification Split-View Modal */}
      <VerificationModal
        doc={activeDoc}
        onClose={handleCloseModal}
        onConfirm={handleConfirm}
        onFlagOther={handleFlagOther}
      />
    </div>
  )
}
