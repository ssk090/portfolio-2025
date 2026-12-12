import type { Item } from "@/components/section-list"

export type WorkRole = {
  title: string
  period: string
  location?: string
  description?: string[]
}

export type WorkCompany = {
  title: string
  href?: string
  location?: string
  /** Company-level bullets when work spans roles without inventing per-role metrics. */
  description?: string[]
  roles: WorkRole[]
}

export const workCompanies: WorkCompany[] = [
  {
    title: "altir india private limited",
    href: "https://www.altir.co/",
    location: "hyderabad, india",
    roles: [
      {
        title: "lead engineer",
        period: "nov 2026 - present",
        location: "hyderabad, india",
        description: [
          "own features across the react frontend and java backend, using ai tools to work across both codebases",
          "build ai tools for the team to use while developing and delivering software",
        ],
      },
      {
        title: "senior software engineer",
        period: "apr 2023 - oct 2026",
        location: "hyderabad, india",
        description: [
          "learned react native and delivered a cross-platform app in two months, receiving positive client feedback",
          "shipped react and typescript features that improved usability and reliability in core client-facing workflows",
          "built reusable react and typescript components so teams could share ui patterns across data-heavy workflows",
        ],
      },
    ],
  },
  {
    title: "infosys limited",
    href: "https://www.infosys.com/",
    location: "hyderabad, india",
    description: [
      "improved reported usability by up to 60% on enterprise apps built with react, angular and typescript",
      "raised unit test coverage from 65% to 85% and connected frontend workflows to spring boot apis backed by mysql",
    ],
    roles: [
      {
        title: "senior systems engineer",
        period: "nov 2020 - mar 2023",
        location: "hyderabad, india",
      },
    ],
  },
]

export const internshipItems: Item[] = [
  {
    title: "airports authority of india",
    role: "intern",
    location: "bhubaneswar, india",
    period: "may 2019 - jun 2019",
    description: [
      "observed atc, communications, and navigation systems in an airport operations setting",
    ],
    href: "https://www.aai.aero/",
  },
  {
    title: "bharat sanchar nigam limited",
    role: "intern",
    location: "bhubaneswar, india",
    period: "may 2018 - jun 2018",
    description: [
      "learned telecom network basics in a field operations setting",
    ],
    href: "https://www.bsnl.co.in/",
  },
]

export const educationItems: Item[] = [
  {
    title: "siksha o anusandhan university",
    role: "btech, electronics and communication engineering",
    period: "2016 - 2020",
    location: "bhubaneswar, india",
    description: ["9.29 cgpa"],
    href: "https://www.soa.ac.in/",
  },
  {
    title: "shivam junior college",
    role: "12th",
    location: "hyderabad, india",
    period: "2014 - 2016",
    description: [],
  },
  {
    title: "kendriya vidyalaya",
    role: "10th",
    period: "2014",
    description: [],
    href: "https://kvsangathan.nic.in/",
  },
]

export const certifications = [
  "python quick start",
  "aws educate intro to gen ai",
  "career edge - knockdown the lockdown",
  "full stack web development",
  "automate your workflows with generative ai",
] as const
