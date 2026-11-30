"use client"

import { useState } from "react"
import type { Badge, BadgeCategory } from "@/lib/tracker/achievements"
import { cn } from "@/lib/utils"
import { BadgeCard, CATEGORY_META } from "./badge-card"

type Tab = "earned" | "remaining"

export function AwardsTabs({ badges }: { badges: Badge[] }) {
  const earned = badges.filter((b) => b.achieved)
  const remaining = badges.filter((b) => !b.achieved)
  const [tab, setTab] = useState<Tab>(earned.length > 0 ? "earned" : "remaining")
  const shown = tab === "earned" ? earned : remaining
  const categories = Object.keys(CATEGORY_META) as BadgeCategory[]

  const tabs: { value: Tab; label: string; count: number }[] = [
    { value: "earned", label: "Earned", count: earned.length },
    { value: "remaining", label: "Remaining", count: remaining.length },
  ]

  return (
    <section className="flex flex-col gap-5">
      <div
        className="grid grid-cols-2 gap-1 rounded-2xl border border-border bg-surface p-1 sm:inline-grid sm:w-80"
        role="tablist"
        aria-label="Badges"
      >
        {tabs.map((t) => (
          <button
            key={t.value}
            type="button"
            role="tab"
            aria-selected={tab === t.value}
            onClick={() => setTab(t.value)}
            className={cn(
              "flex h-11 items-center justify-center gap-2 rounded-xl text-sm font-semibold text-muted-foreground transition-all duration-200 hover:text-foreground",
              tab === t.value && "bg-brand-gradient text-white shadow-[0_6px_18px_-10px_var(--primary)] hover:text-white"
            )}
          >
            {t.label}
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-xs tabular-nums",
                tab === t.value ? "bg-white/20" : "bg-muted"
              )}
            >
              {t.count}
            </span>
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <p className="surface px-4 py-10 text-center text-sm text-muted-foreground">
          {tab === "earned"
            ? "No badges yet. Complete today's habits to earn your first one."
            : "Every badge earned. Legendary."}
        </p>
      ) : (
        categories.map((category) => {
          const group = shown.filter((b) => b.category === category)
          if (group.length === 0) return null
          const meta = CATEGORY_META[category]
          const Icon = meta.icon
          return (
            <div key={category} className="animate-fade-up flex flex-col gap-3">
              <div className="flex items-center gap-2">
                <Icon className="size-4.5 text-muted-foreground" />
                <h2 className="text-lg font-semibold tracking-tight">{meta.label}</h2>
                <span className="text-xs text-faint tabular-nums">{group.length}</span>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {group.map((b) => (
                  <BadgeCard key={b.id} badge={b} />
                ))}
              </div>
            </div>
          )
        })
      )}
    </section>
  )
}
