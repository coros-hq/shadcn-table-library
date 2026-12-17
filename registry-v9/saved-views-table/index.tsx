import { issues } from './data'
import { SavedViewsTable } from './data-table'

export function SavedViewsDemo() {
  return <SavedViewsTable data={issues} />
}
