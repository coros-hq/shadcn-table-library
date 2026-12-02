import { defineConfig } from 'vitest/config'
import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin'
import { playwright } from '@vitest/browser-playwright'

const dirname = path.dirname(fileURLToPath(import.meta.url))

// Kept apart from vite.config.ts on purpose: the app config loads TanStack
// Start, Nitro and devtools, which tests don't need and which keep the test
// process from exiting.
export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [viteReact()],
  test: {
    projects: [
      {
        // Fast jsdom smoke tests: `npm run test:unit`
        extends: true,
        test: {
          name: 'unit',
          environment: 'jsdom',
          include: ['src/**/*.test.{ts,tsx}'],
          setupFiles: ['./src/test/setup.ts'],
        },
      },
      {
        // Renders every generated table story (src/stories/tables, from
        // `npm run stories:local`) in a real browser: `npm run test:stories`, see
        // https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon
        extends: true,
        plugins: [
          tailwindcss(),
          storybookTest({ configDir: path.join(dirname, '.storybook') }),
        ],
        // storybook/test imports @testing-library/dom as a bare external, so
        // its CJS deps (aria-query, lz-string) reach the browser unbundled
        // unless Vite pre-bundles the whole thing up front.
        optimizeDeps: { include: ['storybook/test'] },
        test: {
          name: 'storybook',
          browser: {
            enabled: true,
            headless: true,
            provider: playwright({}),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
    ],
  },
})
