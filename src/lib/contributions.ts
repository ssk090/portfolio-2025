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

export type DailyContribution = { date: string; count: number }

function toActivities(counts: Map<string, number>) {
  return Array.from(counts, ([date, count]) => ({
    date,
    count,
    level: Math.min(4, Math.ceil(count / 5)),
  })).sort((a, b) => a.date.localeCompare(b.date))
}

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
  return toActivities(counts)
}

function parseContributionCount(text: string): number | null {
  if (/^No contributions\b/i.test(text)) return 0
  const raw = text.match(/^([\d,]+)\s+contributions?\b/i)?.[1]
  if (!raw) return null
  const count = Number(raw.replaceAll(",", ""))
  return Number.isSafeInteger(count) && count >= 0 ? count : null
}

/**
 * Parse the public GitHub contributions page when no API token is available.
 * Each day cell links to a tooltip that states its contribution count.
 */
export function parseContributionCalendar(html: string): DailyContribution[] {
  const countsByCell = new Map<string, number>()
  for (const match of html.matchAll(
    /<tool-tip\b([^>]*)>([\s\S]*?)<\/tool-tip>/g,
  )) {
    const attrs = match[1] ?? ""
    const cellId = attrs.match(/\bfor="([^"]+)"/)?.[1]
    if (!cellId) continue
    const text = (match[2] ?? "")
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim()
    const count = parseContributionCount(text)
    if (count !== null) countsByCell.set(cellId, count)
  }

  const days: DailyContribution[] = []
  for (const match of html.matchAll(/<td\b([^>]*)>/g)) {
    const attrs = match[1] ?? ""
    const date = attrs.match(/\bdata-date="(\d{4}-\d{2}-\d{2})"/)?.[1]
    const cellId = attrs.match(/\bid="([^"]+)"/)?.[1]
    if (!date || !cellId) continue
    const count = countsByCell.get(cellId)
    if (count !== undefined) days.push({ date, count })
  }

  if (days.length === 0) {
    throw new Error("GitHub contribution calendar unavailable")
  }
  return days.sort((a, b) => a.date.localeCompare(b.date))
}

export function mergeContributionDays(calendars: DailyContribution[][]) {
  const counts = new Map<string, number>()
  for (const days of calendars) {
    for (const { date, count } of days) {
      counts.set(date, (counts.get(date) ?? 0) + count)
    }
  }
  return toActivities(counts)
}
