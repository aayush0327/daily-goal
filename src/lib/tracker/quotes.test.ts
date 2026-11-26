import { describe, expect, it } from "vitest"
import { QUOTES, randomQuote, statusLine } from "./quotes"

describe("quotes", () => {
  it("picks a quote using the given random source", () => {
    expect(randomQuote(() => 0)).toBe(QUOTES[0])
    expect(randomQuote(() => 0.9999)).toBe(QUOTES[QUOTES.length - 1])
  })

  it("returns a status line per progress band", () => {
    expect(statusLine(0)).toBe("Let's get started")
    expect(statusLine(30)).toBe("Good start, keep going")
    expect(statusLine(60)).toBe("You're almost there 🔥")
    expect(statusLine(100)).toBe("All done today 🎉")
  })
})
