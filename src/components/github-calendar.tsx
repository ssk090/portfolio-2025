import { getContributions } from "@/lib/github-calendar"
import { ContributionGrid } from "./contribution-grid"

export default async function GitHubCalendar() {
  const days = await getContributions()
  return (
    <div
      className="flex justify-center my-8"
      role="group"
      aria-label="GitHub contributions in the last year"
    >
      {days?.length ? (
        <ContributionGrid days={days} />
      ) : (
        <p className="text-sm text-neutral-500">
          GitHub contributions are temporarily unavailable.
        </p>
      )}
    </div>
  )
}
