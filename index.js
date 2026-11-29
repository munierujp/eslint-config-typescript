// @ts-check

import comments from '@eslint-community/eslint-plugin-eslint-comments/configs'
import { defineConfig } from 'eslint/config'
import importNewlines from 'eslint-plugin-import-newlines'
import importX from 'eslint-plugin-import-x'
import jsdoc from 'eslint-plugin-jsdoc'
import sonarjs from 'eslint-plugin-sonarjs'
import tsdoc from 'eslint-plugin-tsdoc'
import unicorn from 'eslint-plugin-unicorn'
import neostandard from 'neostandard'

const jsFiles = ['**/*.{js,mjs,cjs,jsx}']
const tsFiles = ['**/*.{ts,mts,cts,tsx}']
const files = [...jsFiles, ...tsFiles]
const tseslint = neostandard.plugins['typescript-eslint']

export default defineConfig([
  {
    name: '@munierujp/typescript/base',
    files,
    extends: [
      ...neostandard({ ts: true, filesTs: tsFiles }),
      comments.recommended,
      sonarjs.configs.recommended,
      unicorn.configs.recommended
    ],
    languageOptions: { ecmaVersion: 'latest' },
    linterOptions: { reportUnusedDisableDirectives: 'error' },
    plugins: {
      'import-newlines': importNewlines,
      'import-x': importX
    },
    rules: {
      // Preserve this config's existing pragmatic exceptions.
      'unicorn/filename-case': 'off',
      'unicorn/no-array-for-each': 'off',
      'unicorn/no-useless-undefined': 'off',
      'unicorn/numeric-separators-style': 'off',
      'unicorn/prefer-query-selector': 'off',
      'unicorn/prefer-spread': 'off',
      'unicorn/prevent-abbreviations': 'off',
      'unicorn/switch-case-braces': ['error', 'avoid'],
      'sonarjs/no-duplicate-string': 'off',
      'sort-imports': 'off',
      'import-x/order': ['error', {
        alphabetize: { order: 'asc', caseInsensitive: true }
      }],
      'import-newlines/enforce': ['error', { items: 1, semi: false }]
    }
  },
  {
    name: '@munierujp/typescript/javascript-docs',
    files: jsFiles,
    extends: [jsdoc.configs['flat/recommended-typescript-flavor']]
  },
  {
    name: '@munierujp/typescript/typescript',
    files: tsFiles,
    extends: [
      ...tseslint.configs.recommended,
      jsdoc.configs['flat/recommended-typescript']
    ],
    plugins: { tsdoc },
    rules: { 'tsdoc/syntax': 'warn' }
  },
  {
    name: '@munierujp/typescript/commonjs',
    files: ['**/*.{cjs,cts}'],
    languageOptions: { sourceType: 'commonjs' },
    rules: {
      'unicorn/prefer-module': 'off',
      '@typescript-eslint/no-require-imports': 'off'
    }
  }
])
