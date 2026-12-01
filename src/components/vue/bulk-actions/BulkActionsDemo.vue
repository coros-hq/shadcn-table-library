<script setup lang="ts">
import { columns } from './columns'
import { generateLeads } from './data'
import BulkActionsTable from './BulkActionsTable.vue'

const leads = generateLeads()
</script>

<template>
  <BulkActionsTable :columns="columns" :data="leads" />
</template>
