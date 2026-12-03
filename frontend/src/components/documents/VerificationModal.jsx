import { useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileText,
  Flag,
  ScanText,
} from 'lucide-react'
import {
  CONFIDENCE_THRESHOLD,
  DOCUMENT_CATEGORIES,
  URGENCY_LEVELS,
} from '@/constants/domain'
import { ConfidenceBar, StatusBadge, UrgencyBadge } from '@/components/common/StatusIndicators'
import { Button } from '@/components/ui/button'
import { Dialog } from '@/components/ui/dialog'
import { Label, Select } from '@/components/ui/input'
import { cn } from '@/lib/utils'

function VerificationModalBody({ doc, onConfirm, onFlagOther, onClose }) {
  const [viewMode, setViewMode] = useState('preview')
  const [category, setCategory] = useState(doc.verifiedCategory)
  const [urgency, setUrgency] = useState(doc.verifiedUrgency)
  const [confirmFlag, setConfirmFlag] = useState(false)

  const isLowConfidence =
    doc.categoryConfidence < CONFIDENCE_THRESHOLD ||
    doc.urgencyConfidence < CONFIDENCE_THRESHOLD

  return (
    <div className="space-y-4">
      {/* Document Info Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-secondary/45 px-4 py-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
            <FileText className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">
              {doc.filename}
            </p>
            <p className="text-xs text-muted-foreground">
              {doc.id} · Brgy. {doc.barangay} · {doc.submittedAt} · {doc.fileType} (
              {doc.fileSize})
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {doc.ocrApplied && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
              <ScanText className="h-3.5 w-3.5 text-primary" />
              OCR applied
            </span>
          )}
          <StatusBadge status={doc.status} />
        </div>
      </div>

      {/* Split View */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: Document Preview / Extracted Text */}
        <div className="space-y-3 rounded-2xl border border-border bg-card p-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-foreground">Document source</p>
              <p className="text-xs text-muted-foreground">
                Inspect content before confirming AI classification
              </p>
            </div>
            <div className="inline-flex rounded-full border border-border bg-secondary/70 p-1">
              {[
                { key: 'preview', label: 'Preview' },
                { key: 'text', label: 'Extracted text' },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setViewMode(tab.key)}
                  className={cn(
                    'rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer',
                    viewMode === tab.key
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {viewMode === 'preview' ? (
            <div className="max-h-[360px] overflow-auto rounded-xl border border-border bg-secondary/35 p-5">
              <div className="mx-auto max-w-lg rounded-xl border border-border bg-card p-5 shadow-xs">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">
                  Sangguniang Kabataan · Brgy. {doc.barangay}
                </p>
                <h4 className="mt-1.5 text-base font-bold text-foreground">
                  {doc.filename.replace(/[_-]/g, ' ').replace(/\.[^.]+$/, '')}
                </h4>
                <p className="mt-3 whitespace-pre-line text-xs leading-relaxed text-muted-foreground">
                  {doc.extractedText}
                </p>
              </div>
            </div>
          ) : (
            <pre className="max-h-[360px] overflow-auto rounded-xl border border-border bg-secondary/40 p-4 font-mono text-xs leading-relaxed whitespace-pre-wrap text-foreground">
              {doc.extractedText}
            </pre>
          )}
        </div>

        {/* Right: AI Predictions & Human Override */}
        <div className="flex flex-col justify-between space-y-4 rounded-2xl border border-border bg-card p-4 lg:col-span-5">
          <div className="space-y-4">
            {isLowConfidence ? (
              <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                <div>
                  <p className="text-xs font-semibold">
                    Below confidence threshold: manual review required
                  </p>
                  <p className="mt-0.5 text-[11px] opacity-90">
                    Category confidence ({doc.categoryConfidence}%) is below{' '}
                    {CONFIDENCE_THRESHOLD}%.
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <div>
                  <p className="text-xs font-semibold">
                    High confidence · human verification required
                  </p>
                  <p className="mt-0.5 text-[11px] opacity-90">
                    Confirm or adjust before routing to LGU offices.
                  </p>
                </div>
              </div>
            )}

            <div className="space-y-3 rounded-xl bg-secondary/45 p-3.5">
              <div>
                <p className="text-[11px] text-muted-foreground">Predicted category</p>
                <p className="text-sm font-bold text-foreground">
                  {doc.predictedCategory}
                </p>
                <div className="mt-1.5">
                  <ConfidenceBar value={doc.categoryConfidence} />
                </div>
              </div>

              <div className="border-t border-border pt-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] text-muted-foreground">Predicted urgency</p>
                  <UrgencyBadge urgency={doc.predictedUrgency} />
                </div>
                <div className="mt-1.5">
                  <ConfidenceBar value={doc.urgencyConfidence} />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="modal-verify-category">Confirm or correct category</Label>
                <Select
                  id="modal-verify-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {DOCUMENT_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="modal-verify-urgency">Confirm or correct urgency</Label>
                <Select
                  id="modal-verify-urgency"
                  value={urgency}
                  onChange={(e) => setUrgency(e.target.value)}
                >
                  {URGENCY_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
          </div>

          {confirmFlag ? (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs dark:border-rose-900 dark:bg-rose-950/40">
              <p className="font-semibold text-rose-800 dark:text-rose-200">
                Flag this document as Other?
              </p>
              <p className="mt-0.5 text-[11px] text-rose-700/90 dark:text-rose-300">
                It will be removed from the queue and logged in the audit ledger.
              </p>
              <div className="mt-2.5 flex items-center justify-end gap-2">
                <Button size="sm" variant="outline" onClick={() => setConfirmFlag(false)}>
                  Cancel
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => onFlagOther(doc.id, urgency)}
                >
                  Confirm Flag
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
              <Button
                size="sm"
                variant="softDestructive"
                onClick={() => setConfirmFlag(true)}
              >
                <Flag className="h-3.5 w-3.5" />
                <span>Flag as Other</span>
              </Button>
              <div className="flex items-center gap-2">
                <Button size="sm" variant="outline" onClick={onClose}>
                  Close
                </Button>
                <Button
                  size="sm"
                  onClick={() => onConfirm(doc.id, category, urgency)}
                >
                  <span>Confirm & Route</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export function VerificationModal({ doc, onClose, onConfirm, onFlagOther }) {
  return (
    <Dialog
      open={!!doc}
      onClose={onClose}
      title="AI Result & Human Verification"
      description="Review the Logistic Regression (TF-IDF) predictions and confirm before routing."
      className="max-w-5xl max-h-[90vh] overflow-y-auto"
    >
      {doc && (
        <VerificationModalBody
          key={doc.id}
          doc={doc}
          onClose={onClose}
          onConfirm={onConfirm}
          onFlagOther={onFlagOther}
        />
      )}
    </Dialog>
  )
}
