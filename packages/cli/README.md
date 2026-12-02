# shad-table

Add tables from [shad-table.dev](https://www.shad-table.dev) to a shadcn app, and get a Storybook story with an autodocs page for each one when you want it. Docs: https://www.shad-table.dev/storybook

```bash
npx shad-table add data-table logs-table   # tables, then asks about Storybook
npx shad-table storybook init              # set up Storybook, story for every installed table
npx shad-table stories                     # add stories for installed tables that lack one
```

`add` runs `shadcn add` for you and picks the TanStack Table v8 or v9 build from your `package.json` (force one with `--v8` / `--v9`). Then it **asks** before it touches Storybook:

| Your project                            | What `add` does                                                |
| --------------------------------------- | -------------------------------------------------------------- |
| Has Storybook                           | Asks "Add a Storybook story for …?" (Enter = yes)              |
| Has no Storybook                        | Asks whether to set Storybook up (Enter = no, nothing changes) |
| No terminal (CI, agents, pipes) or `-y` | Changes nothing, prints the command to run                     |

`--stories` adds the story without asking. `--no-stories` skips the question. Ctrl+C or Ctrl+D at a prompt means no.

The story is plain CSF3 with no Storybook imports, so it works with any React Storybook framework (Vite, Next.js, TanStack…). It renders the demo that ships with the table. Once you wire the table to your own data, point the story at it too.

`storybook init` runs `storybook init`, imports your global CSS (`components.json` → `tailwind.css`) in `.storybook/preview`, then adds stories.

Other options: `-o` (overwrite), `-c <dir>`. To test against a local registry build, set `SHAD_TABLE_REGISTRY_URL=http://localhost:3000`.
