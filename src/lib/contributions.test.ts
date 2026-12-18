import { expect, it } from "vitest"
import {
  mergeCalendars,
  mergeContributionDays,
  parseContributionCalendar,
} from "./contributions"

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

const publicHtml = `
  <td data-date="2026-01-02" id="contribution-day-component-1-0"></td>
  <td data-date="2026-01-01" id="contribution-day-component-0-0"></td>
  <td data-date="2025-12-31" id="contribution-day-component-0-a"></td>
  <tool-tip for="contribution-day-component-0-0">4 contributions on January 1st.</tool-tip>
  <tool-tip for="contribution-day-component-1-0">No contributions on January 2nd.</tool-tip>
  <tool-tip for="contribution-day-component-0-a">0 contributions on December 31st.</tool-tip>
`

it("parses daily counts from GitHub public contribution pages", () => {
  expect(parseContributionCalendar(publicHtml)).toEqual([
    { date: "2025-12-31", count: 0 },
    { date: "2026-01-01", count: 4 },
    { date: "2026-01-02", count: 0 },
  ])
  expect(() => parseContributionCalendar("<html></html>")).toThrow()
})

it("merges public calendars with the same daily thresholds", () => {
  const other = `
    <td data-date="2026-01-01" id="cell-a"></td>
    <td data-date="2026-01-03" id="cell-b"></td>
    <tool-tip for="cell-a">3 contributions on January 1st.</tool-tip>
    <tool-tip for="cell-b">1,000 contributions on January 3rd.</tool-tip>
  `
  expect(
    mergeContributionDays([
      parseContributionCalendar(publicHtml),
      parseContributionCalendar(other),
    ]),
  ).toEqual([
    { date: "2025-12-31", count: 0, level: 0 },
    { date: "2026-01-01", count: 7, level: 2 },
    { date: "2026-01-02", count: 0, level: 0 },
    { date: "2026-01-03", count: 1000, level: 4 },
  ])
})
