import { MAX_BUDGET, seedProjects } from './data'
import type { Project, ProjectPatch } from './data'

/**
 * Stands in for your HTTP API. Swap the bodies of `list` and `update` for
 * fetch calls; the hooks in use-projects.ts don't change.
 */
export interface ProjectsApi {
  list: () => Promise<Project[]>
  update: (id: string, patch: ProjectPatch) => Promise<Project>
  /** Demo only: make every save fail, to show the rollback */
  setFailing: (failing: boolean) => void
}

export class ApiError extends Error {}

export function createProjectsApi({ latency = 900 } = {}): ProjectsApi {
  let rows = seedProjects.map((project) => ({ ...project }))
  let failing = false
  const wait = () => new Promise((resolve) => setTimeout(resolve, latency))

  return {
    async list() {
      await wait()
      return rows.map((project) => ({ ...project }))
    },
    async update(id, patch) {
      await wait()
      if (failing) throw new ApiError('Server unavailable, change undone')
      if (patch.budget !== undefined && patch.budget > MAX_BUDGET) {
        throw new ApiError(
          `Budgets over $${MAX_BUDGET.toLocaleString('en-US')} need approval`,
        )
      }
      const current = rows.find((project) => project.id === id)
      if (!current) throw new ApiError('Project no longer exists')
      // The server has the last word: it trims names and bumps the version
      const saved: Project = {
        ...current,
        ...patch,
        name: (patch.name ?? current.name).trim().replace(/\s+/g, ' '),
        version: current.version + 1,
      }
      rows = rows.map((project) => (project.id === id ? saved : project))
      return { ...saved }
    },
    setFailing(next) {
      failing = next
    },
  }
}
