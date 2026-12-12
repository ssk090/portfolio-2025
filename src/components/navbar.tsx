"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect, useRef } from "react"
import { SlidingDivider } from "@/components/sliding-divider"
import { VisitorCounter } from "@/components/visitor-counter"
import { bindKeymap } from "@/lib/keyboard"

const navItems = [
  { href: "/", label: "home", key: "h", match: (path: string) => path === "/" },
  {
    href: "/writings",
    label: "writings",
    key: "w",
    prefetch: true,
    match: (path: string) =>
      path === "/writings" || path.startsWith("/writings/"),
  },
  {
    href: "/projects",
    label: "projects",
    key: "p",
    match: (path: string) =>
      path === "/projects" || path.startsWith("/projects/"),
  },
  {
    href: "https://drive.google.com/file/d/1aTXZ7JObDVr62YUksRYnaabhtW9vbjUu/view?usp=sharing",
    label: "resume",
    key: "r",
  },
] as const

export function Navbar() {
  const router = useRouter()
  const pathname = usePathname()
  const resumeRef = useRef<HTMLAnchorElement>(null)
  const activeHref =
    navItems.find((item) => "match" in item && item.match(pathname))?.href ??
    null

  useEffect(() => {
    return bindKeymap(
      {
        h: (event) => {
          event.preventDefault()
          router.push("/")
        },
        w: (event) => {
          event.preventDefault()
          router.push("/writings")
        },
        p: (event) => {
          event.preventDefault()
          router.push("/projects")
        },
        r: (event) => {
          event.preventDefault()
          resumeRef.current?.click()
        },
      },
      { ignoreWhenTyping: true, ignoreModifiers: true },
    )
  }, [router])

  return (
    <nav className="relative flex items-center justify-between mb-12 text-sm border-b border-gray-800 pb-4">
      <div className="flex space-x-4">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            data-sliding-divider-item={item.href}
            prefetch={"prefetch" in item ? item.prefetch : undefined}
            {...(item.key === "r"
              ? { ref: resumeRef, target: "_blank", rel: "noopener noreferrer" }
              : {})}
            className="hover:text-accent transition-colors duration-300 ease-in-out"
          >
            <span className="text-accent">[{item.key}]</span> {item.label}
          </Link>
        ))}
      </div>
      <VisitorCounter />
      <SlidingDivider activeId={activeHref} />
    </nav>
  )
}
