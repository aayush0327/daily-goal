"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"
import { addDays, formatLong } from "@/lib/tracker/dates"
import { cn } from "@/lib/utils"

const iconButton = cn(buttonVariants({ variant: "outline" }), "size-11 shrink-0")

export function DateSwitcher({ date, today }: { date: string; today: string }) {
  const router = useRouter()
  const isToday = date === today
  const href = (d: string) => (d === today ? "/" : `/?date=${d}`)

  return (
    <div className="flex items-center gap-2">
      <Link href={href(addDays(date, -1))} className={iconButton} aria-label="Previous day">
        <ChevronLeft />
      </Link>

      {/* The native date input sits invisibly over the label, so tapping it opens the phone's date picker */}
      <label className="relative flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-card ring-1 ring-border">
        <CalendarDays className="size-4 text-muted-foreground" />
        <span className="font-semibold">{isToday ? "Today" : formatLong(date)}</span>
        {isToday && <span className="text-sm text-muted-foreground">{formatLong(date)}</span>}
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
        <span className={cn(iconButton, "pointer-events-none opacity-40")} aria-hidden>
          <ChevronRight />
        </span>
      ) : (
        <Link href={href(addDays(date, 1))} className={iconButton} aria-label="Next day">
          <ChevronRight />
        </Link>
      )}

      {!isToday && (
        <Link href="/" className={cn(buttonVariants({ variant: "secondary" }), "h-11 px-3")}>
          Today
        </Link>
      )}
    </div>
  )
}
