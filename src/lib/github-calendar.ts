import "server-only"
import { hash } from "node:crypto"
import { unstable_cache } from "next/cache"
import { mergeCalendars } from "./contributions"

export const profiles = ["ssk090", "shivanandasai-altir"] as const

// Permissions can change with a new token, even for the same two profiles.
const token = process.env.GITHUB_TOKEN
const getActivity = unstable_cache(
  async () => {
    const response = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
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
  },
  ["github-calendar", ...profiles, hash("sha256", token ?? "")],
  { revalidate: 3600 },
)

export async function getContributions() {
  if (!token) return null
  return getActivity().catch(() => null)
}
