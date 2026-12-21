// For more info, see https://github.com/storybookjs/eslint-plugin-storybook#configuration-flat-config-format
import storybook from 'eslint-plugin-storybook'

//  @ts-check

import { tanstackConfig } from '@tanstack/eslint-config'

export default [
  ...tanstackConfig,
  {
    rules: {
      'import/no-cycle': 'off',
      'import/order': 'off',
      'sort-imports': 'off',
      '@typescript-eslint/array-type': 'off',
      '@typescript-eslint/require-await': 'off',
      'pnpm/json-enforce-catalog': 'off',
      // Fires on defensive checks of runtime data (URL params, parsed input) and
      // on closure-assigned flags that TypeScript narrows too eagerly
      '@typescript-eslint/no-unnecessary-condition': 'off',
    },
  },
  {
    // shadcn/ui primitives are vendored; the shadowed names are theirs
    files: ['src/components/ui/**'],
    rules: { 'no-shadow': 'off' },
  },
  {
    ignores: [
      'eslint.config.js',
      'prettier.config.js',
      'registry-v9/**',
      'scripts/**',
      // build output and generated files
      '.output/**',
      'src/__gen_check/**',
      'registry-stories/**',
      'registry-stories-svelte/**',
      'registry-stories-vue/**',
      'registry-svelte/**',
      'registry-vue/**',
      // outside tsconfig: framework ports, storybook config and skill scripts
      '.storybook/**',
      'skills/**',
      'src/components/vue/**',
      'src/components/svelte/**',
    ],
  },
  ...storybook.configs['flat/recommended'],
]
