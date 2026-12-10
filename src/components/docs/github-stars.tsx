import { useEffect, useState } from 'react'
import { Star } from 'lucide-react'

const REPO = 'coros-hq/shadcn-table-library'

function formatStars(count: number) {
  if (count >= 1000) return `${(count / 1000).toFixed(1).replace(/\.0$/, '')}k`
  return String(count)
}

export function GithubStars() {
  const [stars, setStars] = useState<number | null>(null)

  useEffect(() => {
    let cancelled = false

    fetch(`https://api.github.com/repos/${REPO}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data && typeof data.stargazers_count === 'number') {
          setStars(data.stargazers_count)
        }
      })
      .catch(() => {})

    return () => {
      cancelled = true
    }
  }, [])

  return <GithubStarsLink stars={stars} />
}

/** Presentational link shared by the live counter and its preview states. */
export function GithubStarsLink({ stars }: { stars: number | null }) {
  return (
    <a
      href={`https://github.com/${REPO}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Star ShadTable on GitHub"
      className="group flex h-8 shrink-0 items-center gap-1.5 rounded-md bg-primary px-2 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:gap-2 sm:px-3"
    >
      <Star
        aria-hidden="true"
        className="size-3.5 fill-current motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:rotate-12 motion-safe:group-hover:scale-110"
      />
      <span className="hidden sm:inline whitespace-nowrap">
        Star<span className="hidden lg:inline"> on GitHub</span>
      </span>
      <span
        className="hidden min-w-7 rounded-sm bg-primary-foreground/15 px-1.5 py-0.5 text-center tabular-nums sm:inline"
        aria-label={
          stars === null
            ? 'Star count unavailable'
            : `${stars.toLocaleString('en-US')} stars`
        }
      >
        {stars === null ? '—' : formatStars(stars)}
      </span>
    </a>
  )
}
