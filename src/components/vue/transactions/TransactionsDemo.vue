<script setup lang="ts">
import { OPENING_BALANCE, STATEMENT_DATE, transactions } from './data'
import TransactionsTable from './TransactionsTable.vue'
</script>

<template>
  <TransactionsTable
    :data="transactions"
    :opening-balance="OPENING_BALANCE"
    :today="STATEMENT_DATE"
  />
</template>
