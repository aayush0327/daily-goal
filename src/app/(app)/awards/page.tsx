import { Suspense } from "react"
import { Trophy } from "lucide-react"
import { BadgeCard, CATEGORY_META } from "@/components/awards/badge-card"
import { PageSkeleton } from "@/components/page-skeleton"
import { getMeasurements } from "@/lib/data/measurements"
import { getEntriesRange, getGoalsRange } from "@/lib/data/tracker"
import { getWeights } from "@/lib/data/weight"
import { computeAchievements, type BadgeCategory } from "@/lib/tracker/achievements"
import { todayIST } from "@/lib/tracker/dates"

export default function AwardsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <AwardsContent />
    </Suspense>
  )
}

const ALL_TIME = "2000-01-01"

async function AwardsContent() {
  const weights = await getWeights()
  const today = todayIST()
  const [entries, goals, measurements] = await Promise.all([
    getEntriesRange(ALL_TIME, today),
    getGoalsRange(ALL_TIME, today),
    // The Body tab's table may not exist yet; badges still work without it
    getMeasurements().catch(() => []),
  ])

  const badges = computeAchievements({
    entries,
    goalsFor: (d) => goals.byDate[d] ?? goals.current,
    weights,
    measurements,
    today,
  })
  const unlocked = badges.filter((b) => b.achieved).length
  const upNext = badges
    .filter((b) => !b.achieved && b.progress > 0)
    .sort((a, b) => b.progress - a.progress)
    .slice(0, 3)

  const categories = Object.keys(CATEGORY_META) as BadgeCategory[]

  return (
    <>
      <header>
        <p className="text-sm font-medium text-muted-foreground">Achievements</p>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Awards</h1>
      </header>

      <section className="surface relative flex flex-col gap-5 overflow-hidden p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="pointer-events-none absolute -top-20 -left-10 size-56 rounded-full bg-warning/10 blur-3xl" />
        <div className="relative flex items-center gap-4">
          <div className="flex size-16 items-center justify-center rounded-2xl bg-warning/12 text-warning ring-1 ring-warning/30">
            <Trophy className="size-8" />
          </div>
          <div>
            <p className="text-4xl font-bold tracking-tight tabular-nums">
              {unlocked}
              <span className="text-xl text-muted-foreground"> / {badges.length}</span>
            </p>
            <p className="text-sm text-muted-foreground">badges unlocked</p>
          </div>
        </div>
        <div className="relative flex-1 sm:ml-6">
          <div className="h-2.5 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-[linear-gradient(90deg,var(--warning),var(--protein))] transition-[width] duration-700"
              style={{ width: `${(unlocked / badges.length) * 100}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-faint">{Math.round((unlocked / badges.length) * 100)}% of all badges</p>
        </div>
      </section>

      {upNext.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold tracking-tight">Up next</h2>
          <div className="grid gap-3 md:grid-cols-3">
            {upNext.map((b) => (
              <BadgeCard key={b.id} badge={b} />
            ))}
          </div>
        </section>
      )}

      {categories.map((category) => {
        const group = badges.filter((b) => b.category === category)
        const meta = CATEGORY_META[category]
        const Icon = meta.icon
        return (
          <section key={category} className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Icon className="size-4.5 text-muted-foreground" />
              <h2 className="text-lg font-semibold tracking-tight">{meta.label}</h2>
              <span className="text-xs text-faint tabular-nums">
                {group.filter((b) => b.achieved).length} / {group.length}
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {group.map((b) => (
                <BadgeCard key={b.id} badge={b} />
              ))}
            </div>
          </section>
        )
      })}
    </>
  )
}
