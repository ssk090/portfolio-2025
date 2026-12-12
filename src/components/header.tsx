import { site } from "@/lib/site"
import { ScrambleText } from "@/components/scramble-text"
import { MapPin, Building2 } from "lucide-react"

export function Header() {
  return (
    <header className="mb-16 space-y-4">
      <h1 className="text-4xl font-bold mb-5 animate-fade-in text-white">
        <span className="inline-block">
          <ScrambleText text="shivananda sai" />
        </span>
      </h1>
      <div className="flex flex-col gap-2 text-gray-400">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4" />
          hyderabad, telangana, india
        </div>
        <div className="flex items-center gap-2">
          <Building2 className="w-4 h-4" />
          {site.jobTitle.toLowerCase()} @ {site.worksFor.name.toLowerCase()}
        </div>
      </div>
      <p className="leading-relaxed animate-fade-in-up">
        i’ve spent 6+ years building web and mobile apps with react, typescript,
        next.js, react native, and angular. at altir, i work across the frontend
        and java backend and build ai tools for our engineering team. outside
        work, i’ve had 30+ pull requests merged in open-source projects.
      </p>
    </header>
  )
}
