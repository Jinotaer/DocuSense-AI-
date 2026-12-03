import { useMemo } from 'react'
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
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Inbox,
  Users,
} from 'lucide-react'
import { useAppData } from '@/context/AppDataContext'
import { useInitialLoading } from '@/hooks/useInitialLoading'
import { PageHeader } from '@/components/common/PageHeader'
import { StatCard } from '@/components/common/StatCard'
import { SkeletonFallback } from '@/components/common/SkeletonFallback'
import { UrgencyBadge } from '@/components/common/StatusIndicators'
import { Badge } from '@/components/ui/badge'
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

const OFFICE_NAME = 'LGU Planning Office'
const DONUT_COLORS = ['#7c69ef', '#9c8df5', '#b8aff9', '#3f3d56', '#6b6885', '#d6d1fb']

export function PlanningDashboardPage() {
  const { documents, youthRecords, acknowledgeReceipt } = useAppData()
  const navigate = useNavigate()
  const loading = useInitialLoading(350)

  const inboxDocs = useMemo(
    () => documents.filter((d) => d.routedOffices.includes(OFFICE_NAME)),
    [documents]
  )

  const awaiting = useMemo(
    () => inboxDocs.filter((d) => !d.receivedByOffices.includes(OFFICE_NAME)),
    [inboxDocs]
  )

  const acknowledged = useMemo(
    () => inboxDocs.filter((d) => d.receivedByOffices.includes(OFFICE_NAME)),
    [inboxDocs]
  )

  const highUrgency = useMemo(
    () => inboxDocs.filter((d) => d.verifiedUrgency === 'High'),
    [inboxDocs]
  )

  // Aggregated YDIS count only (strict RBAC: no individual youth PII exposed)
  const barangaysRepresented = useMemo(
    () => new Set(youthRecords.map((y) => y.barangay)).size,
    [youthRecords]
  )

  const areaData = {
    labels: ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    datasets: [
      {
        label: 'Routed to Planning',
        data: [6, 9, 8, 12, 11, 14, Math.max(8, inboxDocs.length + 10)],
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
        label: 'Acknowledged',
        data: [5, 8, 8, 11, 10, 13, Math.max(6, acknowledged.length + 9)],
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

  const categoryBreakdown = useMemo(() => {
    const counts = new Map()
    for (const doc of inboxDocs) {
      const cat = doc.verifiedCategory || doc.predictedCategory || 'Other'
      counts.set(cat, (counts.get(cat) || 0) + 1)
    }
    if (counts.size === 0) {
      return [
        ['ABYIP', 1],
        ['ABP', 1],
        ['CBYDP', 1],
      ]
    }
    return Array.from(counts.entries())
  }, [inboxDocs])

  const donutData = {
    labels: categoryBreakdown.map(([label]) => label),
    datasets: [
      {
        data: categoryBreakdown.map(([, count]) => count),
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
        title="Planning Office Overview"
        description="LGU Planning Office · Monitor routed SK plans, acknowledge deliveries, and review aggregated youth statistics."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" onClick={() => navigate('/ydis/statistics')}>
              <BarChart3 className="h-4 w-4" />
              <span>Youth Statistics</span>
            </Button>
            <Button onClick={() => navigate('/inbox')}>
              <Inbox className="h-4 w-4" />
              <span>Open Inbox</span>
            </Button>
          </div>
        }
      />

      {/* 4 KPI Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Awaiting receipt"
          tag="Inbox"
          value={String(awaiting.length).padStart(2, '0')}
          trend={awaiting.length > 0 ? 'Requires acknowledgment' : 'All caught up'}
          trendTone={awaiting.length > 0 ? 'neutral' : 'positive'}
          metaItems={[{ icon: Inbox, label: `${inboxDocs.length} routed total` }]}
        />
        <StatCard
          title="Acknowledged plans"
          tag="Received"
          value={String(acknowledged.length).padStart(2, '0')}
          trend="Logged in audit ledger"
          trendTone="positive"
          metaItems={[{ icon: CheckCircle2, label: 'Delivery confirmed' }]}
        />
        <StatCard
          title="High urgency plans"
          tag="Priority"
          value={String(highUrgency.length).padStart(2, '0')}
          trend={highUrgency.length > 0 ? 'Prioritize for evaluation' : 'No urgent backlog'}
          trendTone={highUrgency.length > 0 ? 'danger' : 'positive'}
          metaItems={[{ icon: AlertTriangle, label: 'Verified High priority' }]}
        />
        <StatCard
          title="Municipal youth count"
          tag="YDIS Stats"
          value={String(youthRecords.length)}
          trend={`${barangaysRepresented} barangays reporting`}
          trendTone="positive"
          metaItems={[{ icon: Users, label: 'Aggregated view only' }]}
        />
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader className="flex-row flex-wrap items-center justify-between gap-2 space-y-0">
            <div>
              <CardTitle>Routed plan flow</CardTitle>
              <CardDescription>
                Monthly SK plans forwarded to LGU Planning Office vs. acknowledged
              </CardDescription>
            </div>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-primary" />
                Routed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-[#b8aff9]" />
                Acknowledged
              </span>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-[250px] w-full">
              <Line data={areaData} options={areaOptions} />
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Plans by category</CardTitle>
            <CardDescription>
              Breakdown of verified documents routed to Planning Office
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-5 sm:flex-row">
            <div className="relative h-[190px] w-[190px] shrink-0">
              <Doughnut
                data={donutData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                }}
              />
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-foreground">{inboxDocs.length}</span>
                <span className="text-[11px] text-muted-foreground">Routed</span>
              </div>
            </div>
            <div className="w-full space-y-2.5">
              {categoryBreakdown.map(([label, count], idx) => (
                <div key={label} className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: DONUT_COLORS[idx % DONUT_COLORS.length] }}
                    />
                    <span className="truncate font-medium text-foreground">{label}</span>
                  </span>
                  <span className="font-semibold tabular-nums text-foreground">{count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Routed Plans Table */}
      <Card>
        <CardHeader className="flex-row flex-wrap items-center justify-between gap-3 space-y-0">
          <div>
            <CardTitle>Recent routed plans</CardTitle>
            <CardDescription>
              Latest verified SK documents forwarded by LYDO to LGU Planning Office
            </CardDescription>
          </div>
          <Button variant="ghost" size="sm" onClick={() => navigate('/inbox')}>
            <span>View full inbox</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </CardHeader>
        <CardContent className="px-0 pb-2">
          <Skeleton
            name="planning-dashboard-table"
            loading={loading}
            fallback={<SkeletonFallback rows={4} />}
          >
            {inboxDocs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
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
                    <TableHead>Receipt Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {inboxDocs.slice(0, 6).map((doc) => {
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
                        <TableCell>
                          {isReceived ? (
                            <Badge variant="success">Received</Badge>
                          ) : (
                            <Badge variant="warning">Awaiting Receipt</Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          {isReceived ? (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => navigate('/tracking')}
                            >
                              Track
                            </Button>
                          ) : (
                            <Button
                              size="sm"
                              onClick={() => acknowledgeReceipt(doc.id, OFFICE_NAME)}
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>Mark Received</span>
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            )}
          </Skeleton>
        </CardContent>
      </Card>
    </div>
  )
}
