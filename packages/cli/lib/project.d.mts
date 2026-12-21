export function framework(cwd: string): 'react' | 'svelte' | 'vue'
export function componentsDir(cwd: string): string | null
export function installedTables(cwd: string): {
  dir: string | null
  names: string[]
}
