import { Suspense } from "react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { WeeklyProgressChart } from "@/components/weekly-progress-chart"

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-12">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Daily Goal</h1>
          <p className="text-muted-foreground">Track what you get done each day.</p>
        </div>
        <Button>Add goal</Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>This week</CardTitle>
          <CardDescription>Goals completed per day</CardDescription>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<div className="h-64 w-full" />}>
            <WeeklyProgressChart />
          </Suspense>
        </CardContent>
      </Card>
    </main>
  )
}
