import { useMemo, useState } from 'react'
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
import { MapPin, RotateCcw, Users } from 'lucide-react'
import { useAppData } from '@/context/AppDataContext'
import { NYC_CLASSIFICATIONS } from '@/constants/domain'
import { StatCard } from '@/components/common/StatCard'
import { PageHeader } from '@/components/common/PageHeader'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label, Select } from '@/components/ui/input'

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend)

const BARANGAY_COUNTS = {
  Poblacion: 412,
  Iba: 254,
  Imbatug: 218,
  Canangaan: 203,
  Cabulohan: 151,
  Capinonan: 144,
  Dalacutan: 138,
  Freedom: 133,
  Jasaan: 130,
  Lambagan: 126,
  Mandaing: 122,
  Mauswagon: 119,
  Paradise: 116,
  'San Vicente': 113,
  Zamboanguita: 107,
}

const CLASSIFICATION_SHARES = {
  'In-School Youth': 0.434,
  'Out-of-School Youth': 0.169,
  'Youth with Disability': 0.035,
  'Indigenous Peoples Youth': 0.08,
  'Working Youth': 0.201,
  'Unemployed Youth': 0.081,
}

const DONUT_COLORS = ['#7c69ef', '#9c8df5', '#b8aff9', '#3f3d56', '#6b6885', '#d6d1fb']

export function YdisStatisticsPage() {
  const { barangays } = useAppData()
  const [selectedBarangay, setSelectedBarangay] = useState('All')
  const [selectedClass, setSelectedClass] = useState('All')

  const barangayNames = useMemo(() => barangays.map((b) => b.name), [barangays])

  const municipalTotal = barangayNames.reduce(
    (sum, name) => sum + (BARANGAY_COUNTS[name] ?? 24),
    0
  )

  const filteredBarangayCounts = useMemo(() => {
    const share =
      selectedClass === 'All' ? 1 : CLASSIFICATION_SHARES[selectedClass] || 0.1
    return barangayNames.map((brgy) => {
      if (selectedBarangay !== 'All' && selectedBarangay !== brgy) return 0
      return Math.round((BARANGAY_COUNTS[brgy] ?? 24) * share)
    })
  }, [barangayNames, selectedBarangay, selectedClass])

  const matchingTotal = filteredBarangayCounts.reduce((a, b) => a + b, 0)

  const classCounts = useMemo(() => {
    const baseTotal =
      selectedBarangay === 'All'
        ? municipalTotal
        : BARANGAY_COUNTS[selectedBarangay] ?? 24
    return NYC_CLASSIFICATIONS.map((cls) => {
      if (selectedClass !== 'All' && selectedClass !== cls) return 0
      return Math.round(baseTotal * CLASSIFICATION_SHARES[cls])
    })
  }, [selectedBarangay, selectedClass, municipalTotal])

  const barData = {
    labels: barangayNames,
    datasets: [
      {
        label: 'Youth population',
        data: filteredBarangayCounts,
        backgroundColor: '#7c69ef',
        hoverBackgroundColor: '#6551e4',
        borderRadius: 8,
        barThickness: 12,
      },
    ],
  }

  const barOptions = {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: {
        beginAtZero: true,
        grid: { color: 'rgba(110,108,128,0.12)' },
        ticks: { color: '#6e6c80', font: { size: 11 } },
      },
      y: {
        grid: { display: false },
        ticks: { color: '#6e6c80', font: { size: 11 } },
      },
    },
  }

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
        title="YDIS Youth Statistics"
        description="Aggregated barangay population and NYC youth classification analytics."
        actions={
          <Button
            variant="outline"
            onClick={() => {
              setSelectedBarangay('All')
              setSelectedClass('All')
            }}
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset filters</span>
          </Button>
        }
      />

      {/* Filters */}
      <Card>
        <CardContent className="flex flex-wrap items-end justify-between gap-4 p-4">
          <div className="grid flex-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="stats-barangay">Barangay</Label>
              <Select
                id="stats-barangay"
                value={selectedBarangay}
                onChange={(e) => setSelectedBarangay(e.target.value)}
              >
                <option value="All">All {barangayNames.length} barangays</option>
                {barangayNames.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="stats-class">NYC youth classification</Label>
              <Select
                id="stats-class"
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
              >
                <option value="All">All classifications</option>
                {NYC_CLASSIFICATIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <Button
            variant="outline"
            onClick={() => {
              setSelectedBarangay('All')
              setSelectedClass('All')
            }}
          >
            <RotateCcw className="h-4 w-4" />
            <span>Reset filters</span>
          </Button>
        </CardContent>
      </Card>

      {/* KPI Row — consistent comma formatting */}
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          title="Municipal youth total"
          tag="Cabanglasan"
          value={municipalTotal.toLocaleString()}
          trend="Ages 15–30 · RA 10742"
          trendTone="positive"
          metaItems={[{ icon: Users, label: 'All 15 barangays' }]}
        />
        <StatCard
          title="Matching youth"
          tag="Filtered"
          value={matchingTotal.toLocaleString()}
          trend={`${Math.round((matchingTotal / municipalTotal) * 100)}% of municipal total`}
          trendTone="neutral"
          metaItems={[{ icon: MapPin, label: selectedBarangay === 'All' ? 'All barangays' : `Brgy. ${selectedBarangay}` }]}
        />
        <StatCard
          title="Barangays represented"
          tag="Coverage"
          value={selectedBarangay === 'All' ? '15' : '01'}
          trend="100% reporting active"
          trendTone="positive"
        />
      </div>

      {/* Charts */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader>
            <CardTitle>Youth population per barangay</CardTitle>
            <CardDescription>Aggregated counts across Cabanglasan (illustrative snapshot)</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[400px]">
              <Bar data={barData} options={barOptions} />
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader>
            <CardTitle>Youth by NYC classification</CardTitle>
            <CardDescription>Primary reporting group · each youth counted once</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="relative mx-auto h-[210px] w-[210px]">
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
                  {matchingTotal.toLocaleString()}
                </span>
                <span className="text-xs text-muted-foreground">matching youth</span>
              </div>
            </div>

            <div className="mt-6 space-y-2.5">
              {NYC_CLASSIFICATIONS.map((cls, idx) => (
                <div
                  key={cls}
                  className="flex items-center justify-between text-xs"
                >
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: DONUT_COLORS[idx] }}
                    />
                    <span>{cls}</span>
                  </span>
                  <span className="font-semibold text-foreground tabular-nums">
                    {classCounts[idx].toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
