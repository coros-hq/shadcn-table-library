'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'

import { cn } from '#/lib/utils.ts'

const STEP_MS = 3200
const END_PAUSE_MS = 4200

interface DemoPlayerProps {
  /** Window title, e.g. "claude · understand" */
  title: string
  steps: string[]
  /** Renders the scene for the current step. Earlier steps stay shown. */
  children: (step: number) => ReactNode
  className?: string
}

/**
 * A looping, scripted walkthrough. It plays while it is on screen, pauses off
 * screen, and every step can be clicked. With reduced motion it does not play:
 * it opens on the last step and the reader moves through the steps by hand.
 */
export function DemoPlayer({
  title,
  steps,
  children,
  className,
}: DemoPlayerProps) {
  const reduced = useReducedMotion()
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [visible, setVisible] = useState(true)
  const rootRef = useRef<HTMLDivElement>(null)
  const last = steps.length - 1

  useEffect(() => {
    if (!reduced) return
    setPlaying(false)
    setStep(last)
  }, [reduced, last])

  useEffect(() => {
    const node = rootRef.current
    if (!node || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.2 },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  const running = playing && visible
  useEffect(() => {
    if (!running) return
    const id = setTimeout(
      () => setStep((s) => (s >= last ? 0 : s + 1)),
      step >= last ? END_PAUSE_MS : STEP_MS,
    )
    return () => clearTimeout(id)
  }, [running, step, last])

  // Jumping to a step keeps the loop running from there
  const go = useCallback((next: number) => setStep(next), [])

  return (
    <div
      ref={rootRef}
      className={cn('overflow-hidden rounded-xl border bg-card', className)}
    >
      <div className="flex items-center gap-3 border-b bg-muted/40 px-4 py-2">
        <div className="flex gap-1.5" aria-hidden>
          <span className="size-2.5 rounded-full bg-muted-foreground/25" />
          <span className="size-2.5 rounded-full bg-muted-foreground/25" />
          <span className="size-2.5 rounded-full bg-muted-foreground/25" />
        </div>
        <span className="min-w-0 flex-1 truncate font-mono text-xs text-muted-foreground">
          {title}
        </span>
      </div>

      <div className="min-h-[22rem] p-4 sm:p-6">{children(step)}</div>

      <div className="border-t bg-muted/20 px-3 py-3 sm:px-4">
        <ol className="flex flex-wrap gap-2" aria-label="Demo steps">
          {steps.map((label, i) => {
            const active = i === step
            return (
              <li key={label}>
                <button
                  type="button"
                  onClick={() => go(i)}
                  aria-current={active ? 'step' : undefined}
                  className={cn(
                    'relative overflow-hidden rounded-md border px-2.5 py-1 text-xs transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
                    active
                      ? 'border-foreground/30 bg-background font-medium text-foreground'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  <span className="mr-1.5 text-muted-foreground">{i + 1}</span>
                  {label}
                  {active && running ? (
                    <motion.span
                      key={`${step}-bar`}
                      aria-hidden
                      className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-foreground/60"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{
                        duration:
                          (step >= last ? END_PAUSE_MS : STEP_MS) / 1000,
                        ease: 'linear',
                      }}
                    />
                  ) : null}
                </button>
              </li>
            )
          })}
        </ol>
        <p className="sr-only" aria-live="polite">
          Step {step + 1} of {steps.length}: {steps[step]}
        </p>
      </div>
    </div>
  )
}
