import {
  createMutation,
  createQuery,
  useMutationState,
  useQueryClient,
} from '@tanstack/svelte-query'
import type { Mutation, QueryClient } from '@tanstack/svelte-query'
import type { ProjectsApi } from './api'
import type { Project, ProjectPatch } from './data'

export const projectsKey = ['projects'] as const
const updateKey = ['projects', 'update'] as const

export type UpdateVars = { id: string; patch: ProjectPatch }
type Context = { previous?: Project }

export function useProjects(api: ProjectsApi) {
  return createQuery(() => ({ queryKey: projectsKey, queryFn: api.list }))
}

const setProject = (
  client: QueryClient,
  id: string,
  change: (project: Project) => Project,
) =>
  client.setQueryData<Project[]>(projectsKey, (rows) =>
    rows?.map((project) => (project.id === id ? change(project) : project)),
  )

// Counts this mutation too, while its callbacks are running
const pendingSaves = (client: QueryClient, id?: string) =>
  client
    .getMutationCache()
    .findAll({ mutationKey: updateKey, status: 'pending' })
    .filter((m) => !id || (m.state.variables as UpdateVars).id === id).length

export function useUpdateProject(api: ProjectsApi) {
  const client = useQueryClient()

  return createMutation<Project, Error, UpdateVars, Context>(() => ({
    mutationKey: updateKey,
    mutationFn: ({ id, patch }) => api.update(id, patch),

    onMutate: async ({ id, patch }) => {
      // An older refetch landing now would overwrite the optimistic value
      await client.cancelQueries({ queryKey: projectsKey })
      const previous = client
        .getQueryData<Project[]>(projectsKey)
        ?.find((project) => project.id === id)
      setProject(client, id, (project) => ({ ...project, ...patch }))
      return { previous }
    },

    onError: (_error, { id, patch }, context) => {
      const previous = context?.previous
      if (!previous) return
      // Roll back this row only, and only the fields no newer edit has touched
      setProject(client, id, (project) => {
        const restored = { ...project }
        for (const key of Object.keys(patch) as (keyof ProjectPatch)[]) {
          if (project[key] === patch[key]) {
            Object.assign(restored, { [key]: previous[key] })
          }
        }
        return restored
      })
    },

    onSuccess: (saved) => {
      // The server's copy wins, unless a newer edit to this row is still saving
      if (pendingSaves(client, saved.id) === 1) {
        setProject(client, saved.id, () => saved)
      }
    },

    onSettled: () => {
      // Refetch once the last save lands, so in-flight edits aren't clobbered
      if (pendingSaves(client) === 1) {
        return client.invalidateQueries({ queryKey: projectsKey })
      }
    },
  }))
}

export type RowSave =
  { state: 'saving' } | { state: 'error'; message: string; vars: UpdateVars }

const toSave = (m: Mutation<unknown, Error, unknown, unknown>) => ({
  vars: m.state.variables as UpdateVars,
  status: m.state.status,
  error: m.state.error,
  at: m.state.submittedAt,
})

/** The outcome of each row's latest save, read straight from the mutation cache */
export function useRowSaves(): { readonly current: Map<string, RowSave> } {
  const mutations = useMutationState({
    filters: { mutationKey: updateKey },
    select: (m) => toSave(m as Mutation<unknown, Error, unknown, unknown>),
  })

  const saves = $derived.by(() => {
    const latest = new Map<string, ReturnType<typeof toSave>>()
    for (const m of mutations) {
      const seen = latest.get(m.vars.id)
      if (!seen || m.at >= seen.at) latest.set(m.vars.id, m)
    }

    const result = new Map<string, RowSave>()
    for (const [id, m] of latest) {
      if (m.status === 'pending') result.set(id, { state: 'saving' })
      if (m.status === 'error') {
        result.set(id, {
          state: 'error',
          message: m.error?.message ?? 'Save failed',
          vars: m.vars,
        })
      }
    }
    return result
  })

  return {
    get current() {
      return saves
    },
  }
}
