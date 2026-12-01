<script setup lang="ts">
import { issues } from './data'
import SavedViewsTable from './SavedViewsTable.vue'
</script>

<template>
  <SavedViewsTable :data="issues" />
</template>
