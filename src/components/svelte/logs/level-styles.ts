import type { LogLevel } from './data'

export const levelStyles: Record<LogLevel, { dot: string; text: string }> = {
  error: { dot: 'bg-destructive', text: 'text-destructive' },
  warn: { dot: 'bg-warning', text: 'text-warning' },
  info: { dot: 'bg-info', text: 'text-info' },
  debug: { dot: 'bg-muted-foreground/40', text: 'text-muted-foreground' },
}
