import { getContributions, profiles } from "@/lib/github-calendar"
import { ContributionGrid } from "./contribution-grid"

export default async function GitHubCalendar() {
  const days = await getContributions()
  return (
    <div
      className="flex justify-center my-8"
      role="group"
      aria-label={`GitHub contributions from ${profiles.join(" and ")}`}
    >
      {days?.length ? (
        <ContributionGrid days={days} />
      ) : (
        <div className="flex flex-wrap gap-4">
          {profiles.map((name) => (
            <a
              key={name}
              className="hover:text-accent"
              href={`https://github.com/${name}`}
            >
              @{name}
            </a>
          ))}
        </div>
      )}
    </div>
  )
}
