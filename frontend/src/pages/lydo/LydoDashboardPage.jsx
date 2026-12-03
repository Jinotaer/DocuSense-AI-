import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Skeleton } from 'boneyard-js/react'
import { useInitialLoading } from '@/hooks/useInitialLoading'
import { SkeletonFallback } from '@/components/common/SkeletonFallback'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js'
import { Bar, Doughnut } from 'react-chartjs-2'
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  FileCheck2,
  FileText,
  Filter,
  Plus,
  Route,
  Users,
} from 'lucide-react'
import { useAppData } from '@/context/AppDataContext'
import { DOCUMENT_CATEGORIES, CONFIDENCE_THRESHOLD } from '@/constants/domain'
import { StatCard } from '@/components/common/StatCard'
import { PageHeader } from '@/components/common/PageHeader'
import { UploadDocumentModal } from '@/components/documents/UploadDocumentModal'
import { ConfidenceBar, UrgencyBadge } from '@/components/common/StatusIndicators'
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

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend)

export function LydoDashboardPage() {
  const { documents, youthRecords, offices } = useAppData()
  const navigate = useNavigate()
  const [urgencyFilter, setUrgencyFilter] = useState('All')
  const [uploadOpen, setUploadOpen] = useState(false)
  const loading = useInitialLoading(350)

  const pendingDocs = useMemo(
    () => documents.filter((d) => d.status === 'Pending Verification'),
    [documents]
  )

  const filteredPending = useMemo(() => {
    if (urgencyFilter === 'All') return pendingDocs
    return pendingDocs.filter((d) => d.predictedUrgency === urgencyFilter)
  }, [pendingDocs, urgencyFilter])

  const flaggedCount = pendingDocs.filter(
    (d) => d.categoryConfidence < CONFIDENCE_THRESHOLD
  ).length
  const routedCount = documents.filter(
    (d) => d.status === 'Routed' || d.status === 'Received'
  ).length

  // Count across all 7 official capstone categories
  const categoryCounts = useMemo(() => {
    return DOCUMENT_CATEGORIES.map(
      (cat) => documents.filter((d) => d.verifiedCategory === cat || d.predictedCategory === cat).length
    )
  }, [documents])

  const barData = {
    labels: ['ABP', 'ABYIP', 'CBYDP', 'Const.', 'Members', 'Officers', 'Other'],
    datasets: [
      {
        label: 'Documents',
        data: categoryCounts,
        backgroundColor: '#7c69ef',
        hoverBackgroundColor: '#6753e6',
        borderRadius: 10,
        borderSkipped: false,
        barThickness: 26,
      },
    ],
  }

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { display: false }, ticks: { color: '#6e6c80', font: { size: 11 } } },
      y: {
        beginAtZero: true,
        ticks: { stepSize: 1, color: '#6e6c80', font: { size: 11 } },
        grid: { color: 'rgba(110,108,128,0.12)' },
      },
    },
  }

  const urgencyCounts = [
    documents.filter((d) => d.predictedUrgency === 'High').length,
    documents.filter((d) => d.predictedUrgency === 'Medium').length,
    documents.filter((d) => d.predictedUrgency === 'Low').length,
  ]

  const donutData = {
    labels: ['High', 'Medium', 'Low'],
    datasets: [
      {
        data: urgencyCounts,
        backgroundColor: ['#7c69ef', '#b8aff9', '#3f3d56'],
        borderWidth: 0,
        cutout: '72%',
        borderRadius: 6,
        spacing: 3,
      },
    ],
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="LYDO Overview"
        description="Monitor incoming SK submissions, confidence flags, and routed plans."
        actions={
          <>
            <Button variant="outline" onClick={() => navigate('/audit')}>
              <Filter className="h-4 w-4" />
              <span>Audit Ledger</span>
            </Button>
            <Button onClick={() => setUploadOpen(true)}>
              <Plus className="h-4 w-4" />
              <span>Upload document</span>
            </Button>
          </>
        }
      />

      <UploadDocumentModal open={uploadOpen} onClose={() => setUploadOpen(false)} />

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-xs font-medium text-foreground">
          <Calendar className="h-3.5 w-3.5 text-primary" />
          <span>November – December 2026</span>
        </div>
        <div className="inline-flex items-center gap-1 rounded-full border border-border bg-card p-1">
          {['All', 'High', 'Medium', 'Low'].map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setUrgencyFilter(lvl)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                urgencyFilter === lvl
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Row — FinSet Card Anatomy */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Pending verification"
          tag="Queue"
          value={String(pendingDocs.length).padStart(2, '0')}
          trend="Awaiting LYDO review"
          trendTone="neutral"
          metaItems={[{ icon: FileText, label: `${documents.length} total files` }]}
        />
        <StatCard
          title="Flagged low-confidence"
          tag="< 75%"
          value={String(flaggedCount).padStart(2, '0')}
          trend={flaggedCount > 0 ? 'Manual review required' : 'All high confidence'}
          trendTone={flaggedCount > 0 ? 'danger' : 'positive'}
          metaItems={[{ icon: AlertTriangle, label: 'Threshold 75%' }]}
        />
        <StatCard
          title="Routed documents"
          tag="Dispatched"
          value={String(routedCount).padStart(2, '0')}
          trend="Parallel routing active"
          trendTone="positive"
          metaItems={[{ icon: Route, label: `${offices.length} LGU offices` }]}
        />
        <StatCard
          title="Youth registered"
          tag="YDIS"
          value={(2482 + youthRecords.length).toLocaleString()}
          trend="15 Cabanglasan barangays"
          trendTone="positive"
          metaItems={[{ icon: Users, label: 'Ages 15–30 · RA 10742' }]}
        />
      </div>

      {/* Charts Row (FinSet 2-col asymmetric layout) */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Documents by official category</CardTitle>
              <CardDescription>
                Distribution across the 7 trained Logistic Regression categories
              </CardDescription>
            </div>
            <span className="rounded-full border border-border bg-secondary/70 px-3 py-1 text-xs font-medium text-muted-foreground">
              {documents.length} total
            </span>
          </CardHeader>
          <CardContent>
            <div className="h-[240px]">
              <Bar data={barData} options={barOptions} />
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Urgency breakdown</CardTitle>
            <CardDescription>Predicted priority levels across submissions</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative mx-auto h-[175px] w-[175px]">
              <Doughnut
                data={donutData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                }}
              />
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xs text-muted-foreground">Total</span>
                <span className="text-2xl font-bold text-foreground tabular-nums">
                  {documents.length}
                </span>
              </div>
            </div>
            <div className="mt-4 flex items-center justify-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#7c69ef]" />
                High ({urgencyCounts[0]})
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#b8aff9]" />
                Medium ({urgencyCounts[1]})
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#3f3d56]" />
                Low ({urgencyCounts[2]})
              </span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Verification Queue Table */}
      <Skeleton
        name="lydo-verification-queue"
        loading={loading}
        fallback={<SkeletonFallback rows={5} />}
      >
        <Card>
        <CardHeader className="flex-row flex-wrap items-center justify-between gap-3 space-y-0">
          <div>
            <CardTitle>Documents awaiting verification</CardTitle>
            <CardDescription>
              Review AI category & urgency predictions before routing to LGU offices
            </CardDescription>
          </div>
          {pendingDocs[0] && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => navigate(`/verify/${pendingDocs[0].id}`)}
            >
              <span>Review next document</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          )}
        </CardHeader>
        <CardContent className="px-0 pb-2">
          {filteredPending.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <FileCheck2 className="h-8 w-8 text-primary" />
              <p className="mt-2 text-sm font-semibold text-foreground">
                No pending documents for this filter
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
                  <TableHead>Submitted by</TableHead>
                  <TableHead>Predicted category</TableHead>
                  <TableHead>Urgency</TableHead>
                  <TableHead>Confidence</TableHead>
                  <TableHead>Submitted</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPending.map((doc) => {
                  const lowConf = doc.categoryConfidence < CONFIDENCE_THRESHOLD
                  return (
                    <TableRow key={doc.id}>
                      <TableCell>
                        <div className="font-medium text-foreground">{doc.filename}</div>
                        <div className="text-xs text-muted-foreground">
                          {doc.id} · {doc.fileType}
                          {doc.ocrApplied ? ' · OCR' : ''}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{doc.barangay}</div>
                        <div className="text-xs text-muted-foreground">SK Chairperson</div>
                      </TableCell>
                      <TableCell>
                        <span className="font-medium">{doc.predictedCategory}</span>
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
                          onClick={() => navigate(`/verify/${doc.id}`)}
                        >
                          <span>Review</span>
                          <ArrowRight className="h-3.5 w-3.5" />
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
    </div>
  )
}
