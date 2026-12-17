export type HeatmapRow = {
  label: string
  values: Record<string, number>
}

// One hue, ramped by opacity: the theme's info token, so a consumer's theme recolors it
const HEAT_COLOR = 'var(--info)'
const MIN_ALPHA = 0.08
const MAX_ALPHA = 0.8
const DARK_TEXT_THRESHOLD = 0.5

export function getHeatmapRange(rows: HeatmapRow[], columns: string[]) {
  let min = Infinity
  let max = -Infinity
  for (const row of rows) {
    for (const col of columns) {
      const value = row.values[col]
      if (value < min) min = value
      if (value > max) max = value
    }
  }
  return { min, max }
}

export function getHeatColor(value: number, min: number, max: number) {
  const range = max - min || 1
  const alpha = MIN_ALPHA + ((value - min) / range) * (MAX_ALPHA - MIN_ALPHA)
  return {
    backgroundColor: `color-mix(in oklch, ${HEAT_COLOR} ${Math.round(alpha * 100)}%, transparent)`,
    isDark: alpha > DARK_TEXT_THRESHOLD,
  }
}
