// URLs into the shad-table registry, and the list of tables that have stories.
export const REGISTRY_BASE = (
  process.env.SHAD_TABLE_REGISTRY_URL ?? 'https://www.shad-table.dev'
).replace(/\/+$/, '')

/** "logs-table-v9" / "logs-table-svelte" / "logs-table-vue" -> "logs-table" */
export const baseName = (name) => name.replace(/(-v9)?(-svelte|-vue)?$/, '')

export const tableUrl = (name, major, framework = 'react') =>
  `${REGISTRY_BASE}/r/${baseName(name)}${major === 9 ? '-v9' : ''}${framework === 'svelte' ? '-svelte' : framework === 'vue' ? '-vue' : ''}.json`

/** React stories have no framework suffix. */
const storySuffix = (framework) =>
  framework === 'react' ? '-story' : `-story-${framework}`

export const storyUrl = (name, framework = 'react') =>
  `${REGISTRY_BASE}/r/stories/${baseName(name)}${storySuffix(framework)}.json`

/**
 * Names of tables that ship a story (some demos can't render outside the app,
 * e.g. ones that need server functions). Null if the index can't be fetched;
 * callers then just try the story URL.
 */
export async function tablesWithStories(framework = 'react') {
  try {
    const res = await fetch(`${REGISTRY_BASE}/r/stories/registry.json`)
    if (!res.ok) return null
    const index = await res.json()
    const suffix = storySuffix(framework)
    return new Set(
      index.items
        .filter((item) => item.name.endsWith(suffix))
        .map((item) => item.name.slice(0, -suffix.length)),
    )
  } catch {
    return null
  }
}

/** Names of every published item, or null if the index can't be fetched. */
export async function publishedItems() {
  try {
    const res = await fetch(`${REGISTRY_BASE}/r/registry.json`)
    if (!res.ok) return null
    const index = await res.json()
    return new Set(index.items.map((item) => item.name))
  } catch {
    return null
  }
}
