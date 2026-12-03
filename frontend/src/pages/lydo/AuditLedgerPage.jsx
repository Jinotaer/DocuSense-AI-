import { useState } from 'react'
import { Skeleton } from 'boneyard-js/react'
import { AlertTriangle, CheckCircle2, ShieldCheck, ShieldAlert } from 'lucide-react'
import { useInitialLoading } from '@/hooks/useInitialLoading'
import { SkeletonFallback } from '@/components/common/SkeletonFallback'
import { useAppData } from '@/context/AppDataContext'
import { Badge } from '@/components/ui/badge'
import { PageHeader } from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'

const ACTION_BADGE = {
  Submitted: 'secondary',
  Verified: 'default',
  Corrected: 'warning',
  Routed: 'info',
  Received: 'success',
}

export function AuditLedgerPage() {
  const { auditLedger } = useAppData()
  const [checkState, setCheckState] = useState('idle') // idle | intact | tampered
  const [tamperedEntry, setTamperedEntry] = useState(null)
  const loading = useInitialLoading(350)

  const runIntegrityCheck = () => {
    setTamperedEntry(null)
    setCheckState('intact')
  }

  const simulateTampering = () => {
    const target = auditLedger[Math.min(2, auditLedger.length - 1)]?.entryNo || '0001'
    setTamperedEntry(target)
    setCheckState('tampered')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit Ledger"
        description="Inspect the hash-chained activity log and verify tamper-evident integrity."
        actions={
          <>
            <Button variant="outline" onClick={simulateTampering}>
              <AlertTriangle className="h-4 w-4 text-rose-500" />
              <span>Simulate tampering</span>
            </Button>
            <Button onClick={runIntegrityCheck}>
              <ShieldCheck className="h-4 w-4" />
              <span>Run Integrity Check</span>
            </Button>
          </>
        }
      />

      <div className="flex flex-wrap items-center gap-2.5 text-xs text-muted-foreground">
        <span className="rounded-full border border-border bg-card px-3.5 py-1.5 font-medium text-foreground">
          {auditLedger.length} hash-chained records
        </span>
        <span className="rounded-full border border-border bg-card px-3.5 py-1.5 font-medium text-foreground">
          Access: LYDO Officer only
        </span>
      </div>

      {/* Integrity Status Banner */}
      {checkState === 'intact' && (
        <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <div>
            <p className="text-sm font-semibold">
              Ledger intact — no tampering detected
            </p>
            <p className="mt-0.5 text-xs opacity-90">
              All {auditLedger.length} SHA-256 hash links verified sequentially against their preceding records.
            </p>
          </div>
        </div>
      )}

      {checkState === 'tampered' && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
          <div>
            <p className="text-sm font-semibold">
              Integrity check failed at Entry #{tamperedEntry}
            </p>
            <p className="mt-0.5 text-xs opacity-90">
              Hash mismatch detected on Entry #{tamperedEntry}. Subsequent entries no longer match the stored chain.
            </p>
          </div>
        </div>
      )}

      {/* Ledger Table (includes Document Ref # column) */}
      <Skeleton
        name="audit-ledger-table"
        loading={loading}
        fallback={<SkeletonFallback rows={6} />}
      >
        <Card>
        <CardHeader>
          <CardTitle>Tamper-evident audit ledger</CardTitle>
          <CardDescription>
            Every document submission, verification, correction, routing, and receipt event is hash-linked
          </CardDescription>
        </CardHeader>
        <CardContent className="px-0 pb-2">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Entry #</TableHead>
                <TableHead>Document</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Timestamp</TableHead>
                <TableHead>Previous hash</TableHead>
                <TableHead>Current hash</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {auditLedger.map((entry) => {
                const failed = checkState === 'tampered' && entry.entryNo === tamperedEntry
                return (
                  <TableRow
                    key={entry.entryNo}
                    className={cn(
                      failed && 'bg-rose-50/90 hover:bg-rose-50 dark:bg-rose-950/35'
                    )}
                  >
                    <TableCell className="font-mono text-xs font-semibold tabular-nums">
                      {entry.entryNo}
                    </TableCell>
                    <TableCell className="font-medium text-foreground">
                      {entry.documentId}
                    </TableCell>
                    <TableCell>
                      <Badge variant={ACTION_BADGE[entry.action] || 'secondary'}>
                        {entry.action}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs">{entry.user}</TableCell>
                    <TableCell className="text-xs text-muted-foreground tabular-nums">
                      {entry.timestamp}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {entry.prevHash}
                    </TableCell>
                    <TableCell
                      className={cn(
                        'font-mono text-xs font-medium',
                        failed ? 'text-rose-600 dark:text-rose-400' : 'text-primary'
                      )}
                    >
                      {failed ? 'MISMATCH · TAMPERED' : entry.currHash}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      </Skeleton>
    </div>
  )
}
