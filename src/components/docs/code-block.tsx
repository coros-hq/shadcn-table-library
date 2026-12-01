import { Suspense, lazy, useState } from 'react'
import { Check, Copy } from 'lucide-react'

import { cn } from '#/lib/utils.ts'
import { Button } from '#/components/ui/button.tsx'

const CodeBlockHighlight = lazy(() => import('./code-block-highlight.tsx'))

interface CodeBlockProps {
  code: string
  language?: string
  filename?: string
  className?: string
}

export function CodeBlock({
  code,
  language = 'tsx',
  filename,
  className,
}: CodeBlockProps) {
  const [copied, setCopied] = useState(false)
  const trimmed = code.trim()

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(trimmed)
    } catch {
      // clipboard blocked (insecure context or denied); don't claim success
      return
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <div
      className={cn(
        'rounded-lg border border-inset bg-inset text-inset-foreground',
        className,
      )}
    >
      <div className="flex items-center justify-between border-b border-inset-foreground/10 px-4 py-2">
        <span className="font-mono text-xs text-inset-muted">
          {filename ?? ' '}
        </span>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={copied ? 'Copied' : 'Copy code'}
          onClick={handleCopy}
          className="size-6 text-inset-muted hover:bg-inset-foreground/10 hover:text-inset-foreground"
        >
          {copied ? (
            <Check className="size-3.5" />
          ) : (
            <Copy className="size-3.5" />
          )}
        </Button>
      </div>
      <div className="max-h-[420px] overflow-auto">
        <Suspense
          fallback={
            <pre className="p-4 text-sm leading-relaxed text-inset-muted">
              {trimmed}
            </pre>
          }
        >
          <CodeBlockHighlight code={trimmed} language={language} />
        </Suspense>
      </div>
    </div>
  )
}
