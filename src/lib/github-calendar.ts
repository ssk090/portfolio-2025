import "server-only"
import { hash } from "node:crypto"
import { unstable_cache } from "next/cache"
import {
  mergeCalendars,
  mergeContributionDays,
  parseContributionCalendar,
} from "./contributions"

export const profiles = ["ssk090", "shivanandasai-altir"] as const

// Permissions can change with a new token, even for the same two profiles.
const token = process.env.GITHUB_TOKEN

async function fetchFromGraphQL(authToken: string) {
  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${authToken}`,
      "Content-Type": "application/json",
    },
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
    body: JSON.stringify({
      query: `{
        personal: user(login: "${profiles[0]}") { ...Activity }
        work: user(login: "${profiles[1]}") { ...Activity }
      }
      fragment Activity on User {
        contributionsCollection {
          contributionCalendar { weeks { contributionDays { date contributionCount } } }
        }
      }`,
    }),
  })
  if (!response.ok) throw new Error("GitHub activity unavailable")
  return mergeCalendars(await response.json())
}

async function fetchPublicCalendar(login: string) {
  const response = await fetch(
    `https://github.com/users/${encodeURIComponent(login)}/contributions`,
    {
      headers: {
        Accept: "text/html",
        "User-Agent": "portfolio-2025",
      },
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    },
  )
  if (!response.ok) throw new Error("GitHub contribution calendar unavailable")
  return parseContributionCalendar(await response.text())
}

const getActivity = unstable_cache(
  async () => {
    // Prefer GraphQL when a token works, but fall back to GitHub's public
    // contributions pages so local and preview builds still show the graph.
    if (token) {
      try {
        return await fetchFromGraphQL(token)
      } catch {
        // Missing, expired, or rate-limited token: use the public calendar.
      }
    }
    const calendars = await Promise.all(profiles.map(fetchPublicCalendar))
    return mergeContributionDays(calendars)
  },
  ["github-calendar", ...profiles, hash("sha256", token ?? "")],
  { revalidate: 3600 },
)

export async function getContributions() {
  return getActivity().catch(() => null)
}
