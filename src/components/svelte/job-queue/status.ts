import Ban from '@lucide/svelte/icons/ban'
import CircleAlert from '@lucide/svelte/icons/circle-alert'
import CircleCheck from '@lucide/svelte/icons/circle-check'
import Clock from '@lucide/svelte/icons/clock'
import LoaderCircle from '@lucide/svelte/icons/loader-circle'
import RotateCw from '@lucide/svelte/icons/rotate-cw'
import type { JobStatus } from './data'

/** Label, icon and colors for each status, shared by the badge and the bar */
export const statusStyle: Record<
  JobStatus,
  { label: string; icon: typeof Clock; badge: string; bar: string }
> = {
  queued: {
    label: 'Queued',
    icon: Clock,
    badge: 'text-muted-foreground',
    bar: 'bg-muted-foreground/40',
  },
  running: {
    label: 'Running',
    icon: LoaderCircle,
    badge: 'border-info/40 text-info',
    bar: 'bg-info',
  },
  retrying: {
    label: 'Retrying',
    icon: RotateCw,
    badge: 'border-warning/50 text-warning',
    bar: 'bg-warning',
  },
  succeeded: {
    label: 'Succeeded',
    icon: CircleCheck,
    badge: 'border-success/40 text-success',
    bar: 'bg-success',
  },
  failed: {
    label: 'Failed',
    icon: CircleAlert,
    badge: 'border-destructive/40 text-destructive',
    bar: 'bg-destructive',
  },
  canceled: {
    label: 'Canceled',
    icon: Ban,
    badge: 'text-muted-foreground',
    bar: 'bg-muted-foreground/40',
  },
}
