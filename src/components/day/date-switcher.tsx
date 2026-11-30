"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react"
import { addDays } from "@/lib/tracker/dates"
import { cn } from "@/lib/utils"

const control =
  "flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-surface/80 text-muted-foreground transition-colors hover:text-foreground"

export function DateSwitcher({ date, today }: { date: string; today: string }) {
  const router = useRouter()
  const isToday = date === today
  const href = (d: string) => (d === today ? "/" : `/?date=${d}`)

  return (
    <div className="flex items-center gap-2">
      <Link href={href(addDays(date, -1))} className={control} aria-label="Previous day">
        <ChevronLeft className="size-5" />
      </Link>

      {/* The native date input sits invisibly over the button, so tapping it opens the phone's date picker */}
      <label className={cn(control, "relative w-auto cursor-pointer gap-2 px-3.5 text-sm font-medium")}>
        <CalendarDays className="size-4" />
        <span className="hidden sm:inline">Pick date</span>
        <input
          type="date"
          value={date}
          max={today}
          onChange={(e) => e.target.value && router.push(href(e.target.value))}
          className="absolute inset-0 cursor-pointer opacity-0 [color-scheme:dark]"
          aria-label="Pick a date"
        />
      </label>

      {isToday ? (
        <span className={cn(control, "pointer-events-none opacity-35")} aria-hidden>
          <ChevronRight className="size-5" />
        </span>
      ) : (
        <Link href={href(addDays(date, 1))} className={control} aria-label="Next day">
          <ChevronRight className="size-5" />
        </Link>
      )}

      {!isToday && (
        <Link
          href="/"
          className="flex h-11 items-center rounded-xl bg-brand-gradient px-4 text-sm font-semibold text-white shadow-[0_6px_20px_-10px_var(--primary)]"
        >
          Today
        </Link>
      )}
    </div>
  )
}
