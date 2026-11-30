import { Suspense } from "react"
import { ComparisonGrid } from "@/components/body/comparison-grid"
import { MeasurementChart } from "@/components/body/measurement-chart"
import { MeasurementForm } from "@/components/body/measurement-form"
import { MeasurementHistory } from "@/components/body/measurement-history"
import { PageSkeleton } from "@/components/page-skeleton"
import { getMeasurements } from "@/lib/data/measurements"
import { todayIST } from "@/lib/tracker/dates"
import { measurementComparison } from "@/lib/tracker/measurements"

export default function BodyPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <BodyContent />
    </Suspense>
  )
}

async function BodyContent() {
  const entries = await getMeasurements()
  const today = todayIST()
  const byDate = Object.fromEntries(entries.map((m) => [m.date, m]))

  return (
    <>
      <header>
        <p className="text-sm font-medium text-muted-foreground">Body transformation</p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Measurements</h1>
      </header>
      <ComparisonGrid rows={measurementComparison(entries)} />
      {/* Phones: form, chart, history. Desktop: form left, chart and history right */}
      <div className="grid items-start gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <MeasurementForm today={today} byDate={byDate} />
        </div>
        <div className="flex flex-col gap-4 lg:col-span-7">
          <MeasurementChart entries={entries} />
          <MeasurementHistory entries={entries} />
        </div>
      </div>
    </>
  )
}
