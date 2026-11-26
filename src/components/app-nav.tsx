"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { CalendarDays, Settings, Sun } from "lucide-react"
import { cn } from "@/lib/utils"

const LINKS = [
  { href: "/", label: "Today", icon: Sun },
  { href: "/history", label: "History", icon: CalendarDays },
  { href: "/settings", label: "Settings", icon: Settings },
]

export function AppNav() {
  const pathname = usePathname()

  return (
    <nav className="flex gap-1 rounded-xl bg-card p-1 ring-1 ring-border">
      {LINKS.map(({ href, label, icon: Icon }) => (
        <Link
          key={href}
          href={href}
          className={cn(
            "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
            pathname === href && "bg-primary text-primary-foreground hover:text-primary-foreground"
          )}
        >
          <Icon className="size-4" />
          <span className="hidden sm:inline">{label}</span>
        </Link>
      ))}
    </nav>
  )
}
