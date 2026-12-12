import { SectionHeading } from "@/components/section-heading"

const skillGroups = [
  {
    category: "languages",
    skills: [
      "TypeScript",
      "JavaScript",
      "Java (AI-assisted)",
      "Python",
      "HTML",
      "CSS",
    ],
  },
  {
    category: "frontend",
    skills: [
      "React",
      "Next.js",
      "React Native",
      "Angular",
      "Redux Toolkit",
      "Recoil",
      "React Query",
      "Tailwind CSS",
      "shadcn/ui",
      "Material UI",
    ],
  },
  {
    category: "frontend engineering",
    skills: [
      "Component Architecture",
      "Responsive Design",
      "State Management",
      "REST API Integration",
      "WebSockets",
      "Unit Testing",
      "Performance Optimization",
    ],
  },
  {
    category: "backend",
    skills: ["Node.js", "Express.js", "Spring Boot", "REST APIs", "Prisma ORM"],
  },
  {
    category: "databases",
    skills: ["PostgreSQL", "MongoDB", "MySQL", "Firebase Firestore"],
  },
  {
    category: "applied AI",
    skills: [
      "Google Gemini",
      "Vapi AI",
      "Groq",
      "Ollama",
      "MCP",
      "LLM Integration",
      "AI-Generated Content",
      "AI Evaluation Workflows",
      "Conversational AI",
    ],
  },
  {
    category: "devops & tools",
    skills: ["Git", "Docker", "Vercel", "AWS EC2", "AWS RDS", "Jest"],
  },
] as const

function SkillBadge({ tech }: { tech: string }) {
  return (
    <span className="px-1.5 py-0.5 text-gray-300 bg-gray-800/50 transition-colors hover:border-accent/50 duration-300 hover:text-accent border border-gray-800">
      {tech.toLowerCase()}
    </span>
  )
}

export function SkillsSection() {
  return (
    <section className="mb-16 animate-fade-in-up">
      <SectionHeading>skills</SectionHeading>
      <div className="space-y-4">
        {skillGroups.map((group) => (
          <div key={group.category}>
            <h3 className="text-gray-500 uppercase tracking-wider mb-1.5 font-mono">
              {group.category}
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {group.skills.map((tech) => (
                <SkillBadge tech={tech} key={tech} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
