// Palette check: which colours does the new table paint that the app's own
// screens never show? Measured from computed styles, so "looks close" can't
// pass for a match.
//
// Two calls, both in the browser (e.g. Playwright page.evaluate):
//
//   const check = fs.readFileSync('<skill>/scripts/palette-check.js', 'utf8')
//   const run = (...args) => page.evaluate(`(${check})(...${JSON.stringify(args)})`)
//
//   1. Reference: on 2-3 existing app screens (dashboard, settings, a form),
//      collect what the app paints:
//        const ref = []
//        for (const url of screens) { await page.goto(url); ref.push(...(await run(null)).palette) }
//
//   2. Table: on the new table's page, with a row selected, the detail panel
//      open and the bulk bar showing, compare:
//        const report = await run('<selector for the new table root>', ref)
//
// Installed shad-table blocks never count as reference (they would vouch for
// themselves): their folders are skipped via [data-shad-table] or any
// selector passed in `ignore`.
//
// report.foreign lists every colour painted inside the table that appears
// nowhere in the reference, most-used first, with where it is painted. Each
// entry is a miss to fix, unless it is a status colour the card allows.
function paletteCheck(
  rootSelector,
  reference = [],
  ignore = ['[data-shad-table]'],
) {
  const ctx = document.createElement('canvas').getContext('2d')
  const norm = (value) => {
    ctx.fillStyle = '#000'
    ctx.fillStyle = value
    return ctx.fillStyle
  }
  const painted = (value) =>
    value &&
    value !== 'none' &&
    value !== 'transparent' &&
    !/rgba?\([^)]*,\s*0\)$/.test(value)

  const colorsOf = (el) => {
    const s = getComputedStyle(el)
    const out = []
    const add = (prop, value) => painted(value) && out.push([prop, norm(value)])
    add('background', s.backgroundColor)
    if (el.childElementCount === 0 && el.textContent.trim())
      add('text', s.color)
    if (parseFloat(s.borderTopWidth) > 0) add('border', s.borderTopColor)
    if (parseFloat(s.borderLeftWidth) > 0) add('border', s.borderLeftColor)
    for (const m of s.boxShadow.matchAll(
      /(rgba?\([^)]*\)|oklch\([^)]*\)|oklab\([^)]*\)|#[0-9a-f]{3,8})/gi,
    ))
      add('shadow', m[1])
    if (el instanceof SVGElement) {
      add('fill', s.fill)
      add('stroke', s.stroke)
    }
    return out
  }
  const visible = (el) => {
    const r = el.getBoundingClientRect()
    return (
      r.width > 0 &&
      r.height > 0 &&
      getComputedStyle(el).visibility !== 'hidden'
    )
  }
  const describe = (el) => {
    const cls = typeof el.className === 'string' ? el.className : ''
    return `<${el.tagName.toLowerCase()}${cls ? ` class="${cls.slice(0, 90)}"` : ''}>`
  }

  const root = rootSelector ? document.querySelector(rootSelector) : null
  if (rootSelector && !root)
    return { error: `no element matches ${rootSelector}` }

  const outside = new Set(reference)
  const inside = new Map()
  for (const el of document.querySelectorAll('body *')) {
    if (!visible(el)) continue
    const inTable = root?.contains(el)
    if (!inTable && ignore.some((sel) => el.closest(sel))) continue
    for (const [prop, color] of colorsOf(el)) {
      if (!inTable) outside.add(color)
      else {
        if (!inside.has(color)) inside.set(color, [])
        inside.get(color).push(`${prop} on ${describe(el)}`)
      }
    }
  }

  if (!root) return { palette: [...outside] }
  return {
    foreign: [...inside]
      .filter(([color]) => !outside.has(color))
      .sort((a, b) => b[1].length - a[1].length)
      .map(([color, where]) => ({
        color,
        count: where.length,
        examples: where.slice(0, 3),
      })),
  }
}
