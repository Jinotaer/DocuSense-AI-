import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BarChart3, CheckCircle2, Eye, Inbox, AlertTriangle } from 'lucide-react'
import { useAppData } from '@/context/AppDataContext'
import { StatCard } from '@/components/common/StatCard'
import { PageHeader } from '@/components/common/PageHeader'
import { UrgencyBadge } from '@/components/common/StatusIndicators'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog } from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

const OFFICE_NAME = 'LGU Planning Office'

export function PlanningInboxPage() {
  const { documents, acknowledgeReceipt } = useAppData()
  const navigate = useNavigate()
  const [previewDoc, setPreviewDoc] = useState(null)

  const inboxDocs = documents.filter((d) => d.routedOffices.includes(OFFICE_NAME))
  const awaiting = inboxDocs.filter((d) => !d.receivedByOffices.includes(OFFICE_NAME))
  const acknowledged = inboxDocs.filter((d) => d.receivedByOffices.includes(OFFICE_NAME))
  const highUrgency = inboxDocs.filter((d) => d.verifiedUrgency === 'High')

  return (
    <div className="space-y-6">
      <PageHeader
        title="Planning Office Inbox"
        description="Receive verified plans routed to LGU Planning Office and acknowledge delivery."
        actions={
          <Button onClick={() => navigate('/ydis/statistics')}>
            <BarChart3 className="h-4 w-4" />
            <span>View Youth Statistics</span>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Awaiting acknowledgment"
          tag="Inbox"
          value={String(awaiting.length).padStart(2, '0')}
          trend="Routed to LGU Planning"
          trendTone="neutral"
          metaItems={[{ icon: Inbox, label: `${inboxDocs.length} routed total` }]}
        />
        <StatCard
          title="Received & acknowledged"
          tag="Completed"
          value={String(acknowledged.length).padStart(2, '0')}
          trend="Logged in audit ledger"
          trendTone="positive"
          metaItems={[{ icon: CheckCircle2, label: 'Delivery confirmed' }]}
        />
        <StatCard
          title="High urgency plans"
          tag="Priority"
          value={String(highUrgency.length).padStart(2, '0')}
          trend="Prioritize for review"
          trendTone={highUrgency.length > 0 ? 'danger' : 'positive'}
          metaItems={[{ icon: AlertTriangle, label: 'Verified High priority' }]}
        />
      </div>

      <Card>
        <CardHeader className="flex-row flex-wrap items-center justify-between gap-3 space-y-0">
          <div>
            <CardTitle>Routed documents</CardTitle>
            <CardDescription>
              Verified plans forwarded by the LYDO Officer to LGU Planning Office
            </CardDescription>
          </div>
          <Button variant="secondary" onClick={() => navigate('/ydis/statistics')}>
            <BarChart3 className="h-4 w-4" />
            <span>View Youth Statistics</span>
          </Button>
        </CardHeader>
        <CardContent className="px-0 pb-2">
          {inboxDocs.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 text-center">
              <Inbox className="h-8 w-8 text-muted-foreground" />
              <p className="mt-2 text-sm font-semibold text-foreground">
                No documents routed to Planning Office yet
              </p>
              <p className="text-xs text-muted-foreground">
                Verified SK plans routed by LYDO will appear here automatically.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Document / Barangay</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Urgency</TableHead>
                  <TableHead>Remarks</TableHead>
                  <TableHead className="text-right">Acknowledgment</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {inboxDocs.map((doc) => {
                  const isReceived = doc.receivedByOffices.includes(OFFICE_NAME)
                  return (
                    <TableRow key={doc.id}>
                      <TableCell>
                        <p className="font-medium text-foreground">{doc.filename}</p>
                        <p className="text-xs text-muted-foreground">
                          {doc.id} · Brgy. {doc.barangay}
                        </p>
                      </TableCell>
                      <TableCell className="font-medium">{doc.verifiedCategory}</TableCell>
                      <TableCell>
                        <UrgencyBadge urgency={doc.verifiedUrgency} />
                      </TableCell>
                      <TableCell className="max-w-xs truncate text-xs text-muted-foreground">
                        {doc.remarks || '—'}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setPreviewDoc(doc)}
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>View</span>
                          </Button>
                          {isReceived ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Received
                            </span>
                          ) : (
                            <Button
                              size="sm"
                              onClick={() => acknowledgeReceipt(doc.id, OFFICE_NAME)}
                            >
                              Mark as Received
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog
        open={!!previewDoc}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc?.filename}
        description={
          previewDoc
            ? `${previewDoc.id} · Brgy. ${previewDoc.barangay} · ${previewDoc.verifiedCategory}`
            : ''
        }
        footer={
          <Button variant="outline" onClick={() => setPreviewDoc(null)}>
            Close
          </Button>
        }
      >
        <pre className="max-h-72 overflow-auto rounded-xl border border-border bg-secondary/45 p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap text-foreground">
          {previewDoc?.extractedText}
        </pre>
      </Dialog>
    </div>
  )
}
