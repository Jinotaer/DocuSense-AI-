import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Building2, CheckCircle2, Send } from 'lucide-react'
import { useAppData } from '@/context/AppDataContext'
import { useAuth } from '@/context/AuthContext'
import { UrgencyBadge } from '@/components/common/StatusIndicators'
import { PageHeader } from '@/components/common/PageHeader'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label, Textarea } from '@/components/ui/input'
import { Dialog } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'

export function RoutingPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { documents, offices, routeDocument } = useAppData()

  const routableDocs = documents.filter(
    (d) => d.status === 'Verified' || d.status === 'Pending Verification'
  )
  const currentDoc =
    documents.find((d) => d.id === id) || routableDocs[0] || documents[0]

  const [selectedOffices, setSelectedOffices] = useState(['LGU Planning Office'])
  const [remarks, setRemarks] = useState('For technical review and appropriate action.')
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [successOpen, setSuccessOpen] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setError('')
  }, [selectedOffices])

  if (!currentDoc) {
    return (
      <Card>
        <CardContent className="py-16 text-center text-sm text-muted-foreground">
          No documents ready for routing.
        </CardContent>
      </Card>
    )
  }

  const toggleOffice = (officeName) => {
    setSelectedOffices((prev) =>
      prev.includes(officeName)
        ? prev.filter((o) => o !== officeName)
        : [...prev, officeName]
    )
  }

  const handleOpenConfirm = () => {
    if (selectedOffices.length === 0) {
      setError('Select at least one receiving office before routing.')
      return
    }
    setConfirmOpen(true)
  }

  const handleConfirmRoute = () => {
    routeDocument(
      currentDoc.id,
      selectedOffices,
      remarks,
      user?.name || 'LYDO Officer'
    )
    setConfirmOpen(false)
    setSuccessOpen(true)
  }

  return (
    <div className="space-y-5">
      <PageHeader
        title="Document Routing"
        description="Dispatch verified documents to a single office or multiple offices in parallel."
        actions={
          <Button variant="outline" onClick={() => navigate(`/verify/${currentDoc.id}`)}>
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Verification</span>
          </Button>
        }
      />

      {/* Document Banner */}
      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4">
          <div>
            <p className="text-sm font-semibold text-foreground">{currentDoc.filename}</p>
            <p className="text-xs text-muted-foreground">
              {currentDoc.id} · Barangay {currentDoc.barangay}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="default">{currentDoc.verifiedCategory}</Badge>
            <UrgencyBadge urgency={currentDoc.verifiedUrgency} />
            <Badge variant="success">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Verified by LYDO Officer
            </Badge>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: Multi-office checklist & remarks */}
        <div className="space-y-5 lg:col-span-7">
          <Card>
            <CardHeader>
              <CardTitle>Select receiving offices</CardTitle>
              <CardDescription>
                Choose a single office or multiple offices for parallel routing
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {offices
                .filter((o) => o.active)
                .map((office) => {
                  const checked = selectedOffices.includes(office.name)
                  return (
                    <label
                      key={office.id}
                      className={cn(
                        'flex items-start gap-3.5 rounded-2xl border p-4 transition-all cursor-pointer',
                        checked
                          ? 'border-primary bg-accent/55'
                          : 'border-border bg-card hover:border-primary/40'
                      )}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleOffice(office.name)}
                        className="mt-1 h-4 w-4 rounded accent-primary"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-foreground">
                          {office.name}
                        </p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {office.description}
                        </p>
                      </div>
                      <Building2 className="h-4 w-4 shrink-0 text-muted-foreground" />
                    </label>
                  )
                })}

              {error && (
                <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                  {error}
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Remarks (optional)</CardTitle>
              <CardDescription>Notes attached to every routed copy</CardDescription>
            </CardHeader>
            <CardContent>
              <Label htmlFor="routing-remarks" className="sr-only">
                Remarks
              </Label>
              <Textarea
                id="routing-remarks"
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="Add routing instructions or deadline context..."
              />
            </CardContent>
          </Card>
        </div>

        {/* Right: Live Routing Summary Preview */}
        <Card className="flex flex-col justify-between lg:col-span-5">
          <div>
            <CardHeader>
              <CardTitle>Routing summary preview</CardTitle>
              <CardDescription>Confirm details before dispatching</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-xl bg-secondary/50 p-4 space-y-3">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Document
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-foreground">
                    {currentDoc.filename}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {currentDoc.id} · Brgy. {currentDoc.barangay}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
                  <Badge variant="default">{currentDoc.verifiedCategory}</Badge>
                  <UrgencyBadge urgency={currentDoc.verifiedUrgency} />
                </div>

                <div className="border-t border-border pt-3">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Receiving offices ({selectedOffices.length > 1 ? 'Parallel' : 'Single'})
                  </p>
                  {selectedOffices.length === 0 ? (
                    <p className="mt-1 text-xs text-rose-600">No offices selected</p>
                  ) : (
                    <ul className="mt-2 space-y-1.5">
                      {selectedOffices.map((name) => (
                        <li
                          key={name}
                          className="flex items-center gap-2 text-xs font-medium text-foreground"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
                          <span>{name}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {remarks.trim() && (
                  <div className="border-t border-border pt-3">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                      Remarks
                    </p>
                    <p className="mt-1 text-xs text-foreground">{remarks}</p>
                  </div>
                )}
              </div>

              <p className="text-xs text-muted-foreground">
                Each selected office receives its own copy simultaneously and acknowledges
                receipt independently. This action is recorded in the hash-chained audit ledger.
              </p>
            </CardContent>
          </div>

          <div className="flex items-center justify-between gap-2.5 border-t border-border p-5">
            <Button variant="outline" onClick={() => navigate(`/verify/${currentDoc.id}`)}>
              <ArrowLeft className="h-4 w-4" />
              <span>Back</span>
            </Button>
            <Button onClick={handleOpenConfirm}>
              <Send className="h-4 w-4" />
              <span>Route Document</span>
            </Button>
          </div>
        </Card>
      </div>

      {/* Confirm Routing Modal */}
      <Dialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Confirm document routing"
        description={`Dispatch ${currentDoc.filename} to ${selectedOffices.length} office(s)?`}
        footer={
          <>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleConfirmRoute}>Confirm & Route</Button>
          </>
        }
      >
        <div className="space-y-2 text-sm text-muted-foreground">
          <p>
            Destination(s):{' '}
            <strong className="text-foreground">{selectedOffices.join(', ')}</strong>
          </p>
          <p className="text-xs">
            A new tamper-evident entry will be appended to the Audit Ledger.
          </p>
        </div>
      </Dialog>

      {/* Success Modal */}
      <Dialog
        open={successOpen}
        onClose={() => setSuccessOpen(false)}
        title="Document routed successfully"
        description="The document has been dispatched and recorded in the hash-chained audit ledger."
        footer={
          <>
            <Button variant="outline" onClick={() => navigate('/audit')}>
              View Audit Ledger
            </Button>
            <Button onClick={() => navigate('/tracking')}>Go to Status Tracking</Button>
          </>
        }
      >
        <div className="flex items-center gap-3 rounded-xl bg-emerald-50 p-3.5 text-xs text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
          <span>
            <strong>{currentDoc.id}</strong> routed to {selectedOffices.join(', ')}.
          </span>
        </div>
      </Dialog>
    </div>
  )
}
