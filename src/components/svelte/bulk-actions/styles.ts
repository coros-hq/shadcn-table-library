import { statuses } from './data'
import type { LeadStatus } from './data'

export const statusStyle: Record<LeadStatus, string> = {
  new: 'border-info/40 text-info',
  contacted: 'border-warning/50 text-warning',
  qualified: 'border-success/40 text-success',
  lost: 'text-muted-foreground',
}

export const statusDot: Record<LeadStatus, string> = {
  new: 'bg-info',
  contacted: 'bg-warning',
  qualified: 'bg-success',
  lost: 'bg-muted-foreground/50',
}

export const statusLabel = (status: LeadStatus) =>
  statuses.find((s) => s.value === status)?.label ?? status

export const initials = (name: string) =>
  name
    .split(' ')
    .map((part) => part[0])
    .join('')
