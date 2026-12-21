# shad-table

Add tables from [shad-table.dev](https://www.shad-table.dev) to a shadcn app, and get a Storybook story with an autodocs page for each one when you want it. Docs: https://www.shad-table.dev/storybook

```bash
npx shad-table add data-table logs-table   # tables, then asks about Storybook
npx shad-table storybook init              # set up Storybook, story for every installed table
npx shad-table stories                     # add stories for installed tables that lack one
```

In a Svelte project (shadcn-svelte `components.json`, or `svelte` without `react` in `package.json`) `add` runs `shadcn-svelte add` with the `-svelte` items instead, picks v8 or v9 from `@tanstack/svelte-table`, and offers Storybook stories the same way as in React: `<table>.stories.ts` next to the table, with an autodocs page. `storybook init` runs Storybook's own Svelte/SvelteKit setup. The story renders the Svelte demo, and Storybook reads the component's props for Controls. If shadcn-svelte finds files that already exist and can't ask, pass `-o`.

In a Vue project (shadcn-vue `components.json`, or `vue` without `react` or `svelte` in `package.json`) `add` runs `shadcn-vue add` with the `-vue` items. They use TanStack Table v8 (`--v9` installs the same v8 items). Storybook stories work the same way as in React: `<table>.stories.ts` next to the table, rendering the Vue demo, with Controls read from the component's props. `storybook init` runs Storybook's own Vue or Nuxt setup.

`add` runs `shadcn add` for you and picks the TanStack Table v8 or v9 build from your `package.json` (force one with `--v8` / `--v9`). Then it **asks** before it touches Storybook:

| Your project                            | What `add` does                                                |
| --------------------------------------- | -------------------------------------------------------------- |
| Has Storybook                           | Asks "Add a Storybook story for …?" (Enter = yes)              |
| Has no Storybook                        | Asks whether to set Storybook up (Enter = no, nothing changes) |
| No terminal (CI, agents, pipes) or `-y` | Changes nothing, prints the command to run                     |

`--stories` adds the story without asking. `--no-stories` skips the question. Ctrl+C or Ctrl+D at a prompt means no.

The story is plain CSF3 with no Storybook imports, so it works with any React Storybook framework (Vite, Next.js, TanStack…). It renders the demo that ships with the table. Once you wire the table to your own data, point the story at it too.

`storybook init` runs `storybook init`, imports your global CSS (`components.json` → `tailwind.css`) in `.storybook/preview`, then adds stories.

When it adds stories, it also checks `.storybook/main` and fixes two things:

- **Stories not found:** if the `stories` globs don't reach your tables folder (e.g. `app/components/tables` in React Router apps), it adds a glob for it.
- **App framework plugins:** if `vite.config` uses React Router, Remix or TanStack Start, it adds a `viteFinal` that leaves their Vite plugin out, since that plugin crashes Storybook ("The React Router Vite plugin requires the use of a Vite config file"). If your `main` already has a `viteFinal`, it prints the code for you to add instead.

Storybook's Vitest addon reads `vite.config` directly. The CLI doesn't edit that file, but it tells you the fix, e.g. `!process.env.VITEST && reactRouter()`.

Other options: `-o` (overwrite), `-c <dir>`. To test against a local registry build, set `SHAD_TABLE_REGISTRY_URL=http://localhost:3000`.
