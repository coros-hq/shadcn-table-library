import { columns } from './columns'
import { BulkActionsTable } from './data-table'
import { generateLeads } from './data'

export const leads = generateLeads()

export function BulkActionsDemo() {
  return <BulkActionsTable columns={columns} data={leads} />
}
