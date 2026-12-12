// Types for the plain ESM module next to this file, used by the CLI tests
export const STORY_EXTENSIONS: string
export function storybookMain(cwd: string): string | null
export function viteConfigFile(cwd: string): string | null
export function frameworkVitePlugin(cwd: string): string | null
export function addStoriesGlob(
  source: string,
  mainFile: string,
  tablesDir: string,
): string
export function addViteFinal(source: string): string | null
export function viteFinalSnippet(): string
export function hasOwnViteFinal(source: string): boolean
