import { expect, it } from "vitest"
import { mergeCalendars } from "./contributions"

function profile(count: number) {
  return {
    contributionsCollection: {
      contributionCalendar: {
        weeks: [
          {
            contributionDays: [
              { date: "2026-01-01", contributionCount: count },
              { date: "2025-12-31", contributionCount: 0 },
            ],
          },
        ],
      },
    },
  }
}

it("merges counts by date across years using the merged calendar thresholds", () => {
  expect(
    mergeCalendars({ data: { personal: profile(4), work: profile(3) } }),
  ).toEqual([
    { date: "2025-12-31", count: 0, level: 0 },
    { date: "2026-01-01", count: 7, level: 2 },
  ])
})

it.each([
  [5, 1],
  [10, 2],
  [11, 3],
  [15, 3],
  [16, 4],
  [50, 4],
])("renders %i combined contributions at level %i", (count, level) => {
  const data = { personal: profile(1), work: profile(count - 1) }
  expect(mergeCalendars({ data })[1]).toMatchObject({ count, level })
})

it("accepts a complete response with an empty errors array", () => {
  const data = { personal: profile(2), work: profile(1) }
  expect(mergeCalendars({ data, errors: [] })).toEqual(mergeCalendars({ data }))
})

it("rejects missing profiles and partial GraphQL responses", () => {
  expect(() =>
    mergeCalendars({ data: { personal: profile(2), work: null } }),
  ).toThrow()
  expect(() =>
    mergeCalendars({
      errors: [{}],
      data: { personal: profile(1), work: profile(0) },
    }),
  ).toThrow()
})
