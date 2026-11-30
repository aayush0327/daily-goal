"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { CalendarDays, Ruler, Scale, Settings, Sun, Trophy } from "lucide-react"
import { cn } from "@/lib/utils"

const LINKS = [
  { href: "/", label: "Today", icon: Sun },
  { href: "/history", label: "History", icon: CalendarDays },
  { href: "/weight", label: "Weight", icon: Scale },
  { href: "/body", label: "Body", icon: Ruler },
  { href: "/awards", label: "Awards", icon: Trophy },
]

// Pill nav in the header from `md` up; fixed bottom tab bar on phones
export function AppNav() {
  const pathname = usePathname()

  return (
    <>
      <nav className="hidden items-center gap-1 rounded-2xl border border-border bg-surface/80 p-1 backdrop-blur md:flex">
        {LINKS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium text-muted-foreground transition-all duration-200 hover:text-foreground",
                active && "bg-brand-gradient text-white shadow-[0_6px_20px_-10px_var(--primary)] hover:text-white"
              )}
            >
              <Icon className="size-4" />
              {label}
            </Link>
          )
        })}
      </nav>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden">
        <div className="mx-auto flex max-w-lg">
          {LINKS.map(({ href, label, icon: Icon }) => {
            const active = pathname === href
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex min-h-16 flex-1 flex-col items-center justify-center gap-1 text-[11px] font-medium text-faint transition-colors",
                  active && "text-foreground"
                )}
              >
                <span
                  className={cn(
                    "absolute top-0 h-0.5 w-8 rounded-full bg-brand-gradient opacity-0 transition-opacity",
                    active && "opacity-100"
                  )}
                />
                <span
                  className={cn(
                    "flex h-8 w-12 items-center justify-center rounded-full transition-colors",
                    active && "bg-primary/15 text-primary"
                  )}
                >
                  <Icon className="size-5" />
                </span>
                {label}
              </Link>
            )
          })}
        </div>
      </nav>
    </>
  )
}

export function SettingsLink() {
  const pathname = usePathname()
  const active = pathname === "/settings"
  return (
    <Link
      href="/settings"
      aria-label="Settings"
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex size-11 items-center justify-center rounded-xl border border-border bg-surface/80 text-muted-foreground transition-colors hover:text-foreground",
        active && "border-primary/40 text-primary"
      )}
    >
      <Settings className="size-5" />
    </Link>
  )
}
