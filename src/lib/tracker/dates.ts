// All dates are "YYYY-MM-DD" strings; math is done on UTC midnight so the
// server's time zone never shifts a date.

const istFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
})

export function todayIST(now: Date = new Date()): string {
  return istFormatter.format(now)
}

function toUTC(date: string): Date {
  return new Date(`${date}T00:00:00Z`)
}

function fromUTC(d: Date): string {
  return d.toISOString().slice(0, 10)
}

export function addDays(date: string, days: number): string {
  const d = toUTC(date)
  d.setUTCDate(d.getUTCDate() + days)
  return fromUTC(d)
}

export function dayOfWeek(date: string): number {
  return toUTC(date).getUTCDay()
}

export function isValidDate(value: string | undefined | null): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const d = toUTC(value)
  return !Number.isNaN(d.getTime()) && fromUTC(d) === value
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

export function formatShortDay(date: string): string {
  return WEEKDAYS[dayOfWeek(date)]
}

export function formatLong(date: string): string {
  const d = toUTC(date)
  return `${WEEKDAYS[d.getUTCDay()]}, ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`
}

export function formatMonth(month: string): string {
  const [y, m] = month.split("-").map(Number)
  return `${MONTHS[m - 1]} ${y}`
}
