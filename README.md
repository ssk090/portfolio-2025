# Portfolio 2025

Personal portfolio website for **Shivananda Sai** — a Lead Engineer at Altir in Hyderabad. Built with Next.js 16, React 19, TypeScript, Tailwind CSS 4, and MDX.

Live site: [shivanandasai.xyz](https://shivanandasai.xyz/)

## Features

- **Home** — intro, GitHub contribution calendar, work experience, skills, featured projects, and links
- **Work** — companies with nested roles, internships, education, and certifications
- **Projects** — typed project catalog in `src/lib/projects.ts`; the home page takes a `featured` slice, `/projects` renders the full record
- **Writings** — local MDX posts in `posts/`, newest first, with reading time, prev/next adjacency, and drafts excluded from listings
- **Writing search** — `/` opens search, arrows move selection, Enter opens the post, Escape closes and resets
- **Keyboard nav** — `h` home, `w` writings, `p` projects, `r` resume (opens Google Drive)
- **Markdown for agents** — content pages answer `Accept: text/markdown` with a clean markdown body, plus `/llms.txt` and `/docs` as entry points
- **Dynamic OG images** — edge-rendered `/og/home` and `/og/blog` routes for pages and writings
- **Visitor counter** — unique-session presence count streamed into the navbar over SSE; Upstash Redis in production, in-memory fallback locally
- **SEO plumbing** — canonical URLs, Person / Organization / BlogPosting JSON-LD, `robots.txt`, and `sitemap.xml`

## Stack

- Next.js 16 (App Router, Turbopack)
- React 19
- TypeScript
- Tailwind CSS 4
- MDX via `next-mdx-remote` with Shiki highlighting
- Motion
- Zod (frontmatter validation)
- Upstash Redis
- Vitest + Testing Library
- Vercel

## Getting Started

Requires Node 22 and Bun.

```bash
bun install
bun dev
```

Open `http://localhost:3000`.

## Environment Variables

Optionally set `GITHUB_TOKEN` in ignored `.env.local` and in the hosting environment. Use a fine-grained token with public read access only. Never use a `NEXT_PUBLIC_` variable or put credentials in the sample file.

Without a token, the homepage reads GitHub's public contributions pages for both profiles. The calendar adapts [git-contri-merged](https://github.com/ssk090/git-contri-merged)'s daily merge and intensity thresholds on the server, caches the combined result for an hour, and shows an unavailable message if GitHub cannot be reached. Only use accounts whose contribution counts you can publish.

The visitor counter supports Redis-backed persistence with Upstash:

```env
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
```

Without these values the app still runs locally against an in-memory store, so counts reset on restart.

## Scripts

```bash
bun dev     # start development server with Turbopack
bun build   # build for production
bun start   # start production server
bun lint    # run ESLint
bun test    # run the Vitest suite once
```

## Project Structure

```txt
posts/                       MDX writings (frontmatter + body)
public/                      static assets
src/app/                     routes, layouts, metadata
  api/markdown/[[...slug]]   markdown representation of negotiated pages
  api/visitors/track         POST: record a session
  api/visitors/stream        GET: SSE count updates
  og/home · og/blog          edge OG image routes
  llms.txt/                  agent-facing site index
  about/ · contact/ · privacy/ · docs/ · work/
  writings/ · writings/[slug]/ · projects/
  layout.tsx · page.tsx · robots.ts · sitemap.ts
src/components/              UI components
src/lib/                     domain modules (see CONTEXT.md)
  site.ts                    canonical origin, metadata, JSON-LD, OG helpers
  projects.ts                project catalog: all() / featured() / bySlug()
  work-items.ts              companies, roles, internships, education, certs
  writings.ts                corpus: published() / bySlug() / pageModel()
  visitors/                  presence + Redis / in-memory store adapters
  markdown-pages.ts          markdown bodies for content negotiation
  accept.ts                  Accept header negotiation (RFC 9110)
  keyboard.ts                shared key-binding module
  og-image.tsx · og-font.ts  edge OG rendering
src/middleware.ts            text/html vs text/markdown negotiation
```

## Authoring Content

- **Project** — add an entry to `catalog` in `src/lib/projects.ts`. Set `featured: true` to show it on the home page.
- **Work** — edit `workCompanies`, `internshipItems`, `educationItems`, or `certifications` in `src/lib/work-items.ts`.
- **Writing** — add `posts/<slug>.mdx` with frontmatter:

  ```mdx
  ---
  title: Post title
  description: One-line summary used in listings and OG images.
  date: 2025-01-31
  draft: false
  ---
  ```

  Frontmatter is validated with Zod, so a bad date or missing field fails the build with the file name. Drafts stay reachable by slug for preview but never appear in listings or prev/next links.
- **Identity** — name, origin, email, socials, and OG frame live in `src/lib/site.ts`. Change the domain there and canonical URLs, sitemap, robots, and OG tags follow.

## Markdown for Agents

`src/middleware.ts` negotiates between `text/html` and `text/markdown`:

```bash
curl -H "Accept: text/markdown" https://shivanandasai.xyz/writings
curl -H "Accept: text/markdown" https://shivanandasai.xyz/projects
```

- Home, about, contact, privacy, writings, projects, docs, individual writings, and unknown paths are negotiable (`/work` stays HTML-only)
- Unknown markdown paths return a markdown 404 body
- `Accept` headers that reject both types get `406 Not Acceptable`
- Responses send `Vary: Accept, Accept-Encoding`; HTML routes are marked `no-store` at the CDN so a cached document cannot poison the markdown variant
- `/llms.txt` is generated from the same modules, so it can never drift from the pages

## Visitor Counter

The navbar count is permanent and cumulative — once a session is recorded it is never removed.

1. Browser stores a random `visitor_session_id` in `localStorage`
2. `POST /api/visitors/track` records the session (bot user-agents are filtered, session IDs are length-checked)
3. `GET /api/visitors/stream` pushes count updates over SSE every 5 seconds
4. Redis uses `SET NX` plus a `visited_sessions` set so counting is `SCARD` (O(1)) with a backfill path for older keys
5. If tracking or streaming fails, the counter simply stays hidden

## Testing

Tests are colocated with the module they cover (`*.test.ts`, `*.test.tsx`) and run under Vitest with a `@` alias to `src/`:

```bash
bun test
```

Covered areas include Accept negotiation, markdown page bodies, writing corpus/frontmatter, work items, site identity, visitor store, and writing search.

## Deployment

Deployed on Vercel with Bun as the package manager. Production origin is `https://shivanandasai.xyz`, defined once in `src/lib/site.ts`.

## Screenshot

<img width="1537" height="3016" alt="localhost_3000_writings" src="https://github.com/user-attachments/assets/863d9e26-b33d-4fa6-aa8a-2ae1e9df52cf" />
