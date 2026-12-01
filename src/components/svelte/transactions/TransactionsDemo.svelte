<script lang="ts">
  import { OPENING_BALANCE, STATEMENT_DATE, transactions } from './data'
  import TransactionsTable from './TransactionsTable.svelte'
</script>

<TransactionsTable
  data={transactions}
  openingBalance={OPENING_BALANCE}
  today={STATEMENT_DATE}
/>
