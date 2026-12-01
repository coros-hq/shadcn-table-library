<script setup lang="ts">
import { onMounted, onUnmounted, provide } from 'vue'
import { QueryClient, VUE_QUERY_CLIENT } from '@tanstack/vue-query'
import { createProjectsApi } from './api'
import ProjectsTable from './ProjectsTable.vue'

/**
 * Your app most likely installs VueQueryPlugin already; if so, render
 * <ProjectsTable /> on its own and drop the client set up here.
 */
const props = defineProps<{ latency?: number }>()

const client = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000 } },
})
provide(VUE_QUERY_CLIENT, client)
onMounted(() => client.mount())
onUnmounted(() => client.unmount())

const api = createProjectsApi({ latency: props.latency })
</script>

<template>
  <ProjectsTable :api="api" />
</template>
