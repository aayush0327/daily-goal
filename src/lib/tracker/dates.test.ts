import { describe, expect, it } from "vitest"
import { addDays, dayOfWeek, formatLong, isValidDate, todayIST } from "./dates"

describe("dates", () => {
  it("rolls over to the next day at midnight IST", () => {
    expect(todayIST(new Date("2026-11-25T19:00:00Z"))).toBe("2026-11-26")
    expect(todayIST(new Date("2026-11-25T18:00:00Z"))).toBe("2026-11-25")
  })

  it("adds days across month boundaries", () => {
    expect(addDays("2026-11-30", 1)).toBe("2026-12-01")
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28")
  })

  it("returns day of week with Sunday as 0", () => {
    expect(dayOfWeek("2026-11-29")).toBe(0)
    expect(dayOfWeek("2026-11-30")).toBe(1)
  })

  it("validates date strings", () => {
    expect(isValidDate("2026-11-26")).toBe(true)
    expect(isValidDate("2026-02-30")).toBe(false)
    expect(isValidDate("26-11-2026")).toBe(false)
    expect(isValidDate(undefined)).toBe(false)
  })

  it("formats a long label", () => {
    expect(formatLong("2026-11-26")).toBe("Thu, 26 Nov")
  })
})

describe("greeting", () => {
  it("greets by India time of day", async () => {
    const { greetingIST } = await import("./dates")
    expect(greetingIST(new Date("2026-11-30T02:00:00Z"))).toBe("Good morning") // 07:30 IST
    expect(greetingIST(new Date("2026-11-30T08:00:00Z"))).toBe("Good afternoon") // 13:30 IST
    expect(greetingIST(new Date("2026-11-30T13:00:00Z"))).toBe("Good evening") // 18:30 IST
    expect(greetingIST(new Date("2026-11-30T20:00:00Z"))).toBe("Good night") // 01:30 IST
  })
})
