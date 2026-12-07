// Pins the agent skill to one commit, so what an agent installs can't change
// under it. Run after pushing registry changes, then commit the skill.
//
//   npm run skill:pin
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'

const TAGS = 'skills/shad-table/tags.json'
const git = (...args) =>
  execFileSync('git', args, { encoding: 'utf8' }).trim()

git('fetch', '--quiet', 'origin', 'main')
const ref = git('rev-parse', 'origin/main')

// Pinning an older commit than the registry on disk would ship stale tables.
const stale = git('diff', '--name-only', ref, '--', 'public/r')
if (stale) {
  console.error(`public/r differs from origin/main. Push it first:\n${stale}`)
  process.exit(1)
}

const source = readFileSync(TAGS, 'utf8')
writeFileSync(TAGS, source.replace(/("ref": ")[0-9a-f]{40}"/, `$1${ref}"`))
execFileSync('node', ['scripts/build-skill-catalog.mjs'], { stdio: 'inherit' })
console.log(`Skill pinned to ${ref}`)
