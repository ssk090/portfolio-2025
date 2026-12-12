import { z } from "zod"

const day = z.object({
  date: z.iso.date(),
  contributionCount: z.number().int().nonnegative(),
})
const week = z.object({ contributionDays: z.array(day).nonempty() })
const profile = z.object({
  contributionsCollection: z.object({
    contributionCalendar: z.object({ weeks: z.array(week).nonempty() }),
  }),
})

const response = z.object({
  errors: z.array(z.never()).optional(),
  data: z.object({ personal: profile, work: profile }),
})

// Server adaptation of https://github.com/ssk090/git-contri-merged/blob/main/src/utils/merge.ts
// The published component fetches from the browser and cannot hold a private PAT.
export function mergeCalendars(payload: unknown) {
  const { data } = response.parse(payload)
  const counts = new Map<string, number>()
  for (const { contributionsCollection } of Object.values(data)) {
    for (const { contributionDays } of contributionsCollection
      .contributionCalendar.weeks) {
      for (const { date, contributionCount } of contributionDays) {
        counts.set(date, (counts.get(date) ?? 0) + contributionCount)
      }
    }
  }
  return Array.from(counts, ([date, count]) => ({
    date,
    count,
    level: Math.min(4, Math.ceil(count / 5)),
  })).sort((a, b) => a.date.localeCompare(b.date))
}
