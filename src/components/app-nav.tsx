"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { CalendarDays, Scale, Settings, Sun } from "lucide-react"
import { cn } from "@/lib/utils"

const LINKS = [
  { href: "/", label: "Today", icon: Sun },
  { href: "/history", label: "History", icon: CalendarDays },
  { href: "/weight", label: "Weight", icon: Scale },
  { href: "/settings", label: "Settings", icon: Settings },
]

// Bottom tab bar on phones, pill nav in the header from `sm` up
export function AppNav() {
  const pathname = usePathname()

  return (
    <nav
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 flex border-t border-border bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur",
        "sm:static sm:gap-1 sm:rounded-xl sm:border-0 sm:bg-card sm:p-1 sm:pb-1 sm:ring-1 sm:ring-border"
      )}
    >
      {LINKS.map(({ href, label, icon: Icon }) => {
        const active = pathname === href
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex flex-1 flex-col items-center gap-0.5 py-2.5 text-xs font-medium text-muted-foreground transition-colors",
              "sm:flex-none sm:flex-row sm:gap-1.5 sm:rounded-lg sm:px-3 sm:py-1.5 sm:text-sm sm:hover:text-foreground",
              active && "text-primary sm:bg-primary sm:text-primary-foreground sm:hover:text-primary-foreground"
            )}
          >
            <Icon className="size-5 sm:size-4" />
            {label}
          </Link>
        )
      })}
    </nav>
  )
}
