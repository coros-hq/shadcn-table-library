// Browser part of the Svelte CLI demo: opens Tables / Data Table in the running
// Storybook, clicks one column header, and records a video with Playwright.
//
//   node capture-storybook.mjs <out.webm>
//
// Also writes <out.webm>.trim: the seconds of video before the table showed up,
// so record-svelte-cli-demo.sh can cut the loading screen.
import { mkdirSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { chromium } from 'playwright'

const out = process.argv[2] ?? 'browser.webm'
const base = process.env.STORYBOOK_URL ?? 'http://localhost:6006'

const index = await (await fetch(`${base}/index.json`)).json()
const stories = Object.values(index.entries).filter((e) => e.type === 'story')
const entry =
  stories.find((e) => /^tables\/.*data[- ]table$/i.test(e.title)) ??
  stories.find((e) => /data[- ]table/i.test(e.title))
if (!entry) {
  const titles = [...new Set(stories.map((e) => e.title))].join(', ')
  console.error(`No Data Table story in index.json. Titles: ${titles}`)
  process.exit(1)
}
console.log(`Story: ${entry.title} / ${entry.name} (${entry.id})`)

const dir = join(process.cwd(), '.pw-video')
rmSync(dir, { recursive: true, force: true })
mkdirSync(dir)

const browser = await chromium.launch()
const context = await browser.newContext({
  viewport: { width: 1000, height: 600 },
  recordVideo: { dir, size: { width: 1000, height: 600 } },
})
const page = await context.newPage()
const startedAt = Date.now()

await page.goto(`${base}/?path=/story/${entry.id}&panel=false`)
const preview = page.frameLocator('#storybook-preview-iframe')
await preview.locator('table').first().waitFor({ timeout: 60_000 })
const trim = Math.max(0, (Date.now() - startedAt) / 1000 - 0.4)
await page.waitForTimeout(1500)

// One click on a sortable column header (first header button, else column 2).
const buttons = preview.locator('thead th button')
const header = (await buttons.count())
  ? buttons.first()
  : preview.locator('thead th').nth(1)
await header.click()
await page.waitForTimeout(1500)

// Hold the final frame for 2 seconds.
await page.waitForTimeout(2000)

await context.close() // finalizes the video file
const file = readdirSync(dir).find((f) => f.endsWith('.webm'))
renameSync(join(dir, file), out)
writeFileSync(`${out}.trim`, trim.toFixed(2))
rmSync(dir, { recursive: true, force: true })
await browser.close()
console.log(`Wrote ${out} (trim ${trim.toFixed(2)}s)`)
