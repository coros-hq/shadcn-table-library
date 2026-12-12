// Renders public/og-ai-skill.png (1200x630), the social card for /ai-skill.
// Usage: node scripts/build-og-skill.mjs   (needs the playwright dev dependency)
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const root = fileURLToPath(new URL('..', import.meta.url))
const font = (file) =>
  `data:font/woff2;base64,${readFileSync(`${root}public/fonts/${file}`).toString('base64')}`

const modes = [
  ['Understand', 'Profile your data'],
  ['Plan', 'Brief every table'],
  ['Build', 'Pick, install, adapt'],
  ['Scale', 'Fix slow tables'],
]

const html = `<!doctype html><html><head><style>
@font-face{font-family:Outfit;font-weight:400;src:url(${font('Outfit-Regular.woff2')})}
@font-face{font-family:Outfit;font-weight:500;src:url(${font('Outfit-Medium.woff2')})}
@font-face{font-family:Outfit;font-weight:600;src:url(${font('Outfit-SemiBold.woff2')})}
@font-face{font-family:Mono;src:url(${font('GeistMono-Latin.woff2')})}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;font-family:Outfit,sans-serif;color:#111;background:linear-gradient(135deg,#fff,#f1effa);padding:72px 64px;display:grid;grid-template-columns:600px 1fr;gap:48px;align-items:center}
.brand{font-size:30px;font-weight:500;margin-bottom:44px}
h1{font-size:72px;line-height:1.04;font-weight:500;letter-spacing:-1.5px}
p{font-size:28px;line-height:1.4;color:#6b6b7b;margin-top:26px}
.cmd{margin-top:36px;display:inline-block;background:#17171c;color:#e8e8ee;font-family:Mono,monospace;font-size:19px;padding:14px 20px;border-radius:12px}
.card{background:#fff;border:1px solid #e6e4ef;border-radius:20px;box-shadow:0 18px 50px rgba(30,30,30,.12);padding:14px 0}
.row{display:flex;align-items:center;gap:18px;padding:22px 28px;border-top:1px solid #efedf6}
.row:first-child{border-top:0}
.n{width:38px;height:38px;border-radius:10px;background:#efecfb;color:#5b45c9;font-weight:600;font-size:20px;display:grid;place-items:center}
.t{font-size:30px;font-weight:600}
.d{font-size:21px;color:#6b6b7b;margin-top:2px}
</style></head><body>
<div><div class="brand">ShadTable</div>
<h1>An agent skill for tables</h1>
<p>Understand your data, plan the tables, build them and scale them.</p>
<span class="cmd">$ npx skills add coros-hq/shadcn-table-library</span></div>
<div class="card">${modes
  .map(
    ([t, d], i) =>
      `<div class="row"><div class="n">${i + 1}</div><div><div class="t">${t}</div><div class="d">${d}</div></div></div>`,
  )
  .join('')}</div>
</body></html>`

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
await page.setContent(html)
await page.evaluate(() => document.fonts.ready)
await page.screenshot({ path: `${root}public/og-ai-skill.png` })
await browser.close()
console.log('wrote public/og-ai-skill.png')
