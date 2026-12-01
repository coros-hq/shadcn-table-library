# Matching the app's design

Blocks speak in shadcn token **roles**: `primary` for the main action, checked boxes, link buttons and the selected-row bar; `muted` for selected and hovered rows and header fills; `ring` for focus; `background` / `card` for surfaces; `border`; and the status tokens. They pick up whatever those variables hold. That is only right when the app shows what its variables say, and apps drift in two ways:

- **Token drift**: `--primary` left at the `shadcn init` default while the brand lives in `--sidebar-primary`, a `--brand` variable, or hard-coded hexes.
- **Primitive drift**: the app's own `components/ui/*` override the tokens. A `Card` with `bg-white` hard-coded means every card on screen is white whatever `--card` says, so a block painting `bg-card` inside it turns a different colour.

So the truth is what the app **paints**, not what its variables are called. Read tokens, primitives and screens, write a **style card**, map the block onto it, then **measure**.

## 1. Read the tokens

- `components.json` → `tailwind.css` names the stylesheet. Read every variable in `:root` and `.dark`, and the `@theme` block (Tailwind v4) or `theme.extend` in `tailwind.config` (v3).
- Read any `DESIGN.md`, `design-tokens.json`, `tokens.ts` or brand doc in the repo. These win over guesses.
- Note the fonts, `--radius`, and app-specific variables (`--brand`, `--accent-*`, `--surface-*`).

## 2. Read the primitives

The app's `components/ui/*` are its copies of shadcn, and apps edit them. For every primitive the block renders (card, table, button, checkbox, badge, input, select, popover, tabs), diff its classes against stock shadcn and list each hard-coded value: `bg-white` on `Card`, a custom `Button` default variant, a checkbox colour, a radius. These are what the screens actually paint; the block's own surfaces must follow them.

## 3. Read the screens

**Evidence comes only from code the app's authors wrote**: the layout and sidebar, hand-built pages and components, the primitives from step 2. Installed blocks (`components/tables/*`, any earlier shad-table install) and untouched shadcn defaults are not evidence: they inherit the same tokens and would agree with any mistake.

Note which colour each role shows on those screens:

| Role                    | Where to look                                              |
| ----------------------- | ---------------------------------------------------------- |
| brand accent            | logo, active nav item, icon tiles, primary buttons         |
| main action             | the page's primary button                                  |
| selection               | checked controls, selected list items, active nav and tabs |
| links                   | inline text links                                          |
| surfaces                | page background vs cards and panels, as painted (step 2)   |
| row hover / selected    | hand-built lists                                           |
| borders, radius, shadow | cards and inputs                                           |
| density, type           | row height, font sizes and weights, heading font           |

When a role has no authored example (nothing on screen is selected yet), use the brand accent: an app's selection, focus and main action follow its accent unless a screen says otherwise.

## 4. Write the style card

Print it in your reply, next to the fit map, before editing any file:

```
brand accent:   <token> <value> — <file where it's used>
main action:    <…>
selection:      <…>
links:          <…>
surfaces:       page <…> · card/panel <…, as painted> · inputs/buttons inside cards <…>
row states:     hover <…> · selected <…>
borders/radius: <…>
type/density:   <font, base size, row height>
conflicts:      each token or primitive whose name disagrees with what's painted
```

Done when every line cites an authored file, and every conflict is listed. A card whose evidence is an installed block is not done.

## 5. Map the block to the card

- **No conflict**: leave the block's classes alone.
- **Conflict on a shared token** (usually `--primary`): when the user is present, stop and ask in one line before editing, e.g. "`--primary` is green but your accent is orange (`--sidebar-primary`, used in the sidebar and KPI cards). Fix `--primary` app-wide, or only in this table?" When nobody can answer, scope it to the table and say so in the report.
  - **App-wide**: set `--primary`, `--primary-foreground` and `--ring` to the brand values in `:root` and `.dark`. Best when nothing authored depends on the old colour; name the screens that change.
  - **Table only**: rewrite the role classes in the block to the card's token: `bg-primary` / `text-primary-foreground` on buttons, `data-[state=checked]:bg-primary` and `border-primary` on checkboxes (pass a `className` to the app's `Checkbox`), `var(--color-primary)` in arbitrary values (selected-row bars), `variant="link"` text colour, focus `ring`. A wrapper that re-declares `--primary` does not work: `@theme inline` resolves `--color-primary` at `:root`, and portalled popovers, selects and menus render outside the wrapper.
- **Surfaces**: inside an app card, every fill the block paints (toolbars, tab strips, table frames, sticky headers, side panels, outline buttons' `bg-background`, inputs) uses the card's painted surface or `bg-transparent`, never a token that paints a different colour there (`bg-card` inside a `bg-white` Card, `bg-background` buttons inside a card). Row hover and selected fills take the app's row states.
- **Status colours**: `shadcn add` writes the block's `--success`, `--warning`, `--info` and `--tag` into the stylesheet; diff it afterwards and restore any value the app already had. Pieces borrowed without an install bring no variables: add each one they use (`:root`, `.dark`, `@theme`) or the class renders nothing. When the app names its semantic colours differently, map to those.
- **Type and density**: match row height, header weight and font sizes of the app's authored lists. Use the heading font only where the app's own page titles use it.
- **Hard-coded app colours** (on screen, no token): add one token on `:root` (e.g. `--brand`) with its `@theme` mapping and use it, rather than scattering the hex.

## 6. Measure

Eyeballing a screenshot passes near-misses; measure instead with [`scripts/palette-check.js`](../scripts/palette-check.js), which lists every colour the table paints that the app's authored screens never paint.

1. Run the app. On 2–3 existing screens, mark any installed block roots with `data-shad-table` (in the page via `evaluate`) and collect the reference palette (`run(null)`). Leave a `data-shad-table` attribute on the root element of the table you just built, so the next check skips it automatically.
2. On the table's page, put it in its busiest state (a row selected, the detail panel open, the bulk bar or dialog showing) and run the check against the table root.
3. Every entry in `foreign` is a miss: fix it and run again. Allowed: status colours on the card, input borders when the reference screens have no inputs. Name each allowed one in the report.

Done when `foreign` holds only allowed entries. Report the style card, the conflicts and how each was resolved, and the final check output.
