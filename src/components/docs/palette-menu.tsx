import { useCallback, useEffect, useState } from 'react'
import { Check, Palette } from 'lucide-react'

import { Button } from '#/components/ui/button.tsx'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu.tsx'
import { cn } from '#/lib/utils.ts'

/**
 * Site palettes. Graphite is the default (set on <html> in __root); the rest
 * pair a light and a dark theme from Inkwell's list so the light/dark toggle keeps working. The CSS
 * for each lives in styles.css under [data-theme]. Swatches are the light
 * theme's frame, page and accent, for the menu only.
 */
export const palettes = [
  {
    id: 'graphite',
    label: 'Graphite',
    description: 'Grayscale, Graphite and Onyx',
    swatch: ['#f7f7f7', '#ffffff', '#171717'],
  },
  {
    id: 'shadtable',
    label: 'ShadTable',
    description: 'Orange and black',
    swatch: ['#eae8e6', '#fbfaf9', '#f2741f'],
  },
  {
    id: 'parchment',
    label: 'Parchment',
    description: 'Warm cream and amber, Midnight in dark',
    swatch: ['#ede9e0', '#f8f5f0', '#b86e2a'],
  },
  {
    id: 'sepia',
    label: 'Sepia',
    description: 'Aged paper and terracotta, Gruvbox in dark',
    swatch: ['#ede2cf', '#f4ebda', '#c04a1a'],
  },
] as const

export type PaletteId = (typeof palettes)[number]['id']

const STORAGE_KEY = 'palette'

// No data-theme means the visitor chose ShadTable's own orange and black
function readPalette(): PaletteId {
  if (typeof document === 'undefined') return 'graphite'
  const attr = document.documentElement.getAttribute('data-theme')
  return palettes.find((p) => p.id === attr)?.id ?? 'shadtable'
}

export function usePalette() {
  // The inline script in __root has already set data-theme before paint
  const [palette, setPalette] = useState<PaletteId>('graphite')
  useEffect(() => setPalette(readPalette()), [])

  const choose = useCallback((id: PaletteId) => {
    const root = document.documentElement
    if (id === 'shadtable') root.removeAttribute('data-theme')
    else root.setAttribute('data-theme', id)
    try {
      localStorage.setItem(STORAGE_KEY, id)
    } catch {
      // Private mode: the choice still applies for this visit
    }
    setPalette(id)
  }, [])

  return { palette, choose }
}

function Swatch({ colors }: { colors: readonly string[] }) {
  return (
    <span
      aria-hidden
      className="flex h-5 w-8 shrink-0 overflow-hidden rounded-[5px] ring-1 ring-border"
    >
      {colors.map((c) => (
        <span key={c} className="flex-1" style={{ backgroundColor: c }} />
      ))}
    </span>
  )
}

export function PaletteMenu({ className }: { className?: string }) {
  const { palette, choose } = usePalette()
  const current = palettes.find((p) => p.id === palette) ?? palettes[0]

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={`Site palette: ${current.label}. Change palette`}
          className={cn('size-7 text-muted-foreground', className)}
        >
          <Palette className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-72">
        <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
          Site palette
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {palettes.map((p) => (
          <DropdownMenuItem
            key={p.id}
            onSelect={() => choose(p.id)}
            aria-current={p.id === palette ? 'true' : undefined}
            className="gap-3 py-2"
          >
            <Swatch colors={p.swatch} />
            <span className="min-w-0 flex-1">
              <span className="block font-medium">{p.label}</span>
              <span className="block truncate text-xs text-muted-foreground">
                {p.description}
              </span>
            </span>
            {p.id === palette ? (
              <Check aria-hidden className="size-4" />
            ) : null}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
