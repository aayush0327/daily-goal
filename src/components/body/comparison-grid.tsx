import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react"
import { MEASUREMENT_UNIT, type ComparisonRow } from "@/lib/tracker/measurements"
import { cn } from "@/lib/utils"

function Delta({ value, label }: { value: number | null; label: string }) {
  if (value === null) {
    return <span className="text-xs text-faint">{label}: –</span>
  }
  const Icon = value < 0 ? ArrowDownRight : value > 0 ? ArrowUpRight : Minus
  return (
    <span
      className={cn(
        "flex items-center gap-1 text-xs font-medium tabular-nums",
        value < 0 ? "text-success" : value > 0 ? "text-warning" : "text-muted-foreground"
      )}
    >
      <Icon className="size-3.5" />
      {value > 0 ? "+" : ""}
      {value.toFixed(1)} {MEASUREMENT_UNIT} <span className="font-normal text-faint">{label}</span>
    </span>
  )
}

// Each measurement now, against last month and against the first record.
// A smaller number is shown as progress (green).
export function ComparisonGrid({ rows }: { rows: ComparisonRow[] }) {
  return (
    <section className="surface flex flex-col gap-4 p-5 sm:p-6">
      <div>
        <p className="text-xs font-semibold tracking-widest text-faint uppercase">Monthly comparison</p>
        <p className="mt-1 text-sm text-muted-foreground">Latest value vs last month and your first record</p>
      </div>
      {rows.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
          Log your first measurements to see the comparison.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {rows.map((row) => (
            <div key={row.key} className="flex flex-col gap-1.5 rounded-xl border border-border bg-surface/60 p-3">
              <p className="text-xs font-semibold text-muted-foreground">{row.label}</p>
              <p className="text-2xl font-bold tracking-tight tabular-nums">
                {row.current === null ? "–" : row.current.toFixed(1)}
                {row.current !== null && <span className="ml-1 text-sm font-medium text-muted-foreground">{MEASUREMENT_UNIT}</span>}
              </p>
              <Delta value={row.sincePrevious} label="vs last month" />
              <Delta value={row.sinceStart} label="since start" />
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
