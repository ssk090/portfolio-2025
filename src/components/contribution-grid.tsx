"use client"

import { ActivityCalendar, type Activity } from "react-activity-calendar"
import "react-activity-calendar/tooltips.css"

const dateFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeZone: "UTC",
})

export function ContributionGrid({ days }: { days: Activity[] }) {
  return (
    <ActivityCalendar
      data={days}
      colorScheme="dark"
      labels={{ totalCount: "{{count}} contributions in the last year" }}
      theme={{ dark: ["#161b22", "#0e4429", "#006d32", "#26a641", "#39d353"] }}
      tooltips={{
        activity: {
          text: ({ date, count }) =>
            `${count} contribution${count === 1 ? "" : "s"} on ${dateFormat.format(new Date(date))}`,
        },
      }}
    />
  )
}
