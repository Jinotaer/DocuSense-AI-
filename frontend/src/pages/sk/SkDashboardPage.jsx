import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Skeleton } from 'boneyard-js/react'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  ArcElement,
  Tooltip,
  Legend,
} from 'chart.js'
import { Doughnut, Line } from 'react-chartjs-2'
import {
  ArrowRight,
  Clock,
  FileText,
  Plus,
  Route,
  Users,
} from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useAppData } from '@/context/AppDataContext'
import { NYC_CLASSIFICATIONS } from '@/constants/domain'
import { useInitialLoading } from '@/hooks/useInitialLoading'
import { PageHeader } from '@/components/common/PageHeader'
import { StatCard } from '@/components/common/StatCard'
import { SkeletonFallback } from '@/components/common/SkeletonFallback'
import { StatusBadge, UrgencyBadge } from '@/components/common/StatusIndicators'
import { UploadDocumentModal } from '@/components/documents/UploadDocumentModal'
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

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Filler,
  ArcElement,
  Tooltip,
  Legend
)

const DONUT_COLORS = ['#7c69ef', '#9c8df5', '#b8aff9', '#3f3d56', '#6b6885', '#d6d1fb']

export function SkDashboardPage() {
  const { user } = useAuth()
  const { documents, youthRecords } = useAppData()
  const navigate = useNavigate()
  const [uploadOpen, setUploadOpen] = useState(false)
  const loading = useInitialLoading(350)

  const barangay = user?.barangay || 'Poblacion'

  const brgyDocs = useMemo(
    () => documents.filter((d) => d.barangay === barangay),
    [documents, barangay]
  )

  const brgyYouth = useMemo(
    () => youthRecords.filter((y) => y.barangay === barangay),
    [youthRecords, barangay]
  )

  const pendingCount = brgyDocs.filter((d) => d.status === 'Pending Verification').length
  const routedCount = brgyDocs.filter(
    (d) => d.status === 'Routed' || d.status === 'Received'
  ).length

  // FinSet-style smooth curved Area / Line chart
  const areaData = {
    labels: ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    datasets: [
      {
        label: 'Youth encoded (This year)',
        data: [18, 26, 22, 34, 29, 38, 32 + brgyYouth.length],
        borderColor: '#7c69ef',
        backgroundColor: 'rgba(124, 105, 239, 0.16)',
        borderWidth: 2.5,
        fill: true,
        tension: 0.42,
        pointRadius: 3,
        pointHoverRadius: 5,
        pointBackgroundColor: '#7c69ef',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
      },
      {
        label: 'Previous period',
        data: [14, 19, 21, 24, 23, 27, 25],
        borderColor: '#b8aff9',
        backgroundColor: 'transparent',
        borderWidth: 2,
        borderDash: [5, 5],
        fill: false,
        tension: 0.42,
        pointRadius: 0,
        pointHoverRadius: 4,
      },
    ],
  }

  const areaOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { display: false },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: '#6e6c80', font: { size: 11 } },
      },
      y: {
        beginAtZero: true,
        ticks: { color: '#6e6c80', font: { size: 11 } },
        grid: { color: 'rgba(110,108,128,0.14)' },
      },
    },
  }

  const classCounts = useMemo(() => {
    const baseCounts = NYC_CLASSIFICATIONS.map(
      (cls) => brgyYouth.filter((y) => y.classification === cls).length
    )
    const hasRecords = baseCounts.some((c) => c > 0)
    return hasRecords ? baseCounts : [1, 1, 0, 0, 0, 0]
  }, [brgyYouth])

  const donutData = {
    labels: NYC_CLASSIFICATIONS,
    datasets: [
      {
        data: classCounts,
        backgroundColor: DONUT_COLORS,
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
        title="SK Chairperson Overview"
        description={`Barangay ${barangay} · Track your council submissions and youth encoding progress.`}
        actions={
          <>
            <Button variant="outline" onClick={() => navigate('/ydis/registry')}>
              <Users className="h-4 w-4" />
              <span>Youth Registry</span>
            </Button>
            <Button onClick={() => setUploadOpen(true)}>
              <Plus className="h-4 w-4" />
              <span>Upload document</span>
            </Button>
          </>
        }
      />

      <UploadDocumentModal open={uploadOpen} onClose={() => setUploadOpen(false)} />

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total submissions"
          tag={`Brgy. ${barangay}`}
          value={String(brgyDocs.length).padStart(2, '0')}
          trend="SK plans & org docs"
          trendTone="neutral"
          metaItems={[{ icon: FileText, label: 'DOCX, PDF & Excel' }]}
        />
        <StatCard
          title="Pending LYDO review"
          tag="In queue"
          value={String(pendingCount).padStart(2, '0')}
          trend={pendingCount > 0 ? 'Awaiting verification' : 'All reviewed'}
          trendTone={pendingCount > 0 ? 'neutral' : 'positive'}
          metaItems={[{ icon: Clock, label: 'Human-in-the-loop' }]}
        />
        <StatCard
          title="Routed to LGU offices"
          tag="Dispatched"
          value={String(routedCount).padStart(2, '0')}
          trend="Verified by LYDO"
          trendTone="positive"
          metaItems={[{ icon: Route, label: 'Tracked end-to-end' }]}
        />
        <StatCard
          title="Youth encoded"
          tag="YDIS"
          value={String(brgyYouth.length).padStart(2, '0')}
          trend="Ages 15–30 · RA 10742"
          trendTone="positive"
          metaItems={[{ icon: Users, label: `Brgy. ${barangay} registry` }]}
        />
      </div>

      {/* 2-Column Charts Row: FinSet Smooth Area Chart + Donut */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="flex-row flex-wrap items-center justify-between gap-2 space-y-0">
            <div>
              <CardTitle>Youth encoding activity</CardTitle>
              <CardDescription>
                Monthly youth registration trend for Barangay {barangay}
              </CardDescription>
            </div>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#7c69ef]" />
                This year
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#b8aff9]" />
                Previous period
              </span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <Line data={areaData} options={areaOptions} />
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle>Barangay youth profile</CardTitle>
              <CardDescription>Encoded youth by NYC classification</CardDescription>
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => navigate('/ydis/statistics')}
            >
              Full stats
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="relative mx-auto h-[185px] w-[185px]">
              <Doughnut
                data={donutData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                }}
              />
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-foreground tabular-nums">
                  {brgyYouth.length}
                </span>
                <span className="text-xs text-muted-foreground">encoded</span>
              </div>
            </div>

            <div className="mt-5 space-y-2">
              {NYC_CLASSIFICATIONS.map((cls, idx) => (
                <div key={cls} className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: DONUT_COLORS[idx] }}
                    />
                    <span>{cls}</span>
                  </span>
                  <span className="font-semibold text-foreground tabular-nums">
                    {brgyYouth.filter((y) => y.classification === cls).length}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Barangay Submissions */}
      <Skeleton
        name="sk-recent-submissions"
        loading={loading}
        fallback={<SkeletonFallback rows={4} />}
      >
        <Card>
          <CardHeader className="flex-row flex-wrap items-center justify-between gap-3 space-y-0">
            <div>
              <CardTitle>Recent submissions</CardTitle>
              <CardDescription>Latest documents uploaded by Barangay {barangay}</CardDescription>
            </div>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => navigate('/tracking')}
            >
              <span>View all submissions</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </CardHeader>
          <CardContent className="px-0 pb-2">
            {brgyDocs.length === 0 ? (
              <div className="py-10 text-center text-sm text-muted-foreground">
                No documents submitted yet. Click &ldquo;Upload document&rdquo; to submit your first SK plan.
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Document</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Urgency</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Submitted</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {brgyDocs.slice(0, 5).map((doc) => (
                    <TableRow key={doc.id}>
                      <TableCell>
                        <p className="font-medium text-foreground">{doc.filename}</p>
                        <p className="text-xs text-muted-foreground">{doc.id}</p>
                      </TableCell>
                      <TableCell>{doc.verifiedCategory}</TableCell>
                      <TableCell>
                        <UrgencyBadge urgency={doc.verifiedUrgency} />
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={doc.status} />
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {doc.submittedAt}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </Skeleton>
    </div>
  )
}
