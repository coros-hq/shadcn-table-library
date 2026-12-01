<script setup lang="ts">
import { computed, ref } from 'vue'
import { FlexRender, getCoreRowModel, useVueTable } from '@tanstack/vue-table'
import { Check, Loader2 } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { cn } from '@/lib/utils'
import type { ProjectsApi } from './api'
import { columns } from './columns'
import type { ProjectsMeta } from './columns'
import { useProjects, useRowSaves, useUpdateProject } from './use-projects'

const props = defineProps<{ api: ProjectsApi }>()

const projects = useProjects(props.api)
const update = useUpdateProject(props.api)
const saves = useRowSaves()
const failing = ref(false)

function setFailing(next: boolean) {
  failing.value = next
  props.api.setFailing(next)
}

const meta = computed<ProjectsMeta>(() => ({
  update: (id, patch) => update.mutate({ id, patch }),
  retry: (vars) => update.mutate(vars),
  saves: saves.value,
}))

const table = useVueTable({
  get data() {
    return projects.data.value ?? []
  },
  columns,
  getRowId: (row) => row.id,
  getCoreRowModel: getCoreRowModel(),
  get meta() {
    return meta.value
  },
})

const saving = computed(
  () => [...saves.value.values()].filter((s) => s.state === 'saving').length,
)
</script>

<template>
  <div class="space-y-3">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex items-center gap-2">
        <Switch
          id="fail-saves"
          :model-value="failing"
          @update:model-value="setFailing"
        />
        <Label for="fail-saves" class="font-normal">Make saves fail</Label>
      </div>
      <p
        class="flex items-center gap-1.5 text-sm text-muted-foreground"
        aria-live="polite"
      >
        <template v-if="saving > 0">
          <Loader2 class="size-3.5 animate-spin motion-reduce:animate-none" />
          Saving {{ saving }} {{ saving === 1 ? 'change' : 'changes' }}…
        </template>
        <template
          v-else-if="projects.isFetching.value && !projects.isPending.value"
        >
          <Loader2 class="size-3.5 animate-spin motion-reduce:animate-none" />
          Refreshing from server…
        </template>
        <template v-else-if="projects.isSuccess.value">
          <Check class="size-3.5" />
          Up to date
        </template>
      </p>
    </div>

    <div class="overflow-hidden rounded-md border">
      <Table>
        <TableHeader>
          <TableRow
            v-for="headerGroup in table.getHeaderGroups()"
            :key="headerGroup.id"
          >
            <TableHead v-for="header in headerGroup.headers" :key="header.id">
              <FlexRender
                :render="header.column.columnDef.header"
                :props="header.getContext()"
              />
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <template v-if="projects.isPending.value">
            <TableRow v-for="i in 5" :key="i">
              <TableCell v-for="(_, j) in columns" :key="j" class="h-12">
                <Skeleton v-if="j < 3" class="h-4 w-24" />
              </TableCell>
            </TableRow>
          </template>
          <TableRow v-else-if="projects.isError.value">
            <TableCell :colspan="columns.length" class="h-24 text-center">
              <span class="text-muted-foreground">Couldn't load projects.</span>
              {{ ' ' }}
              <Button
                type="button"
                variant="link"
                size="sm"
                @click="projects.refetch()"
              >
                Try again
              </Button>
            </TableCell>
          </TableRow>
          <template v-else>
            <TableRow
              v-for="row in table.getRowModel().rows"
              :key="row.id"
              :data-saving="saves.get(row.id)?.state === 'saving' || undefined"
              :class="
                cn(
                  saves.get(row.id)?.state === 'error' &&
                    'bg-destructive/5 hover:bg-destructive/10',
                )
              "
            >
              <TableCell
                v-for="cell in row.getVisibleCells()"
                :key="cell.id"
                class="py-1.5"
              >
                <FlexRender
                  :render="cell.column.columnDef.cell"
                  :props="cell.getContext()"
                />
              </TableCell>
            </TableRow>
          </template>
        </TableBody>
      </Table>
    </div>
  </div>
</template>
