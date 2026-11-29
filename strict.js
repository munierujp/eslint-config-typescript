// @ts-check

import { defineConfig } from 'eslint/config'
import jsdoc from 'eslint-plugin-jsdoc'
import neostandard from 'neostandard'
import config from './index.js'

const tseslint = neostandard.plugins['typescript-eslint']

export default defineConfig([
  ...config,
  {
    name: '@munierujp/typescript/strict',
    files: ['**/*.{js,mjs,cjs,jsx,ts,mts,cts,tsx}'],
    rules: {
      '@eslint-community/eslint-comments/require-description': 'error'
    }
  },
  {
    name: '@munierujp/typescript/strict-javascript-docs',
    files: ['**/*.{js,mjs,cjs,jsx}'],
    extends: [jsdoc.configs['flat/recommended-typescript-flavor-error']]
  },
  {
    name: '@munierujp/typescript/strict-type-checked',
    files: ['**/*.{ts,mts,cts,tsx}'],
    extends: [
      ...tseslint.configs.strictTypeChecked,
      ...tseslint.configs.stylisticTypeChecked,
      jsdoc.configs['flat/recommended-typescript-error']
    ],
    languageOptions: {
      parserOptions: { project: false, projectService: true }
    },
    rules: { 'tsdoc/syntax': 'error' }
  },
  {
    name: '@munierujp/typescript/strict-commonjs',
    files: ['**/*.cts'],
    languageOptions: { sourceType: 'commonjs' },
    rules: { '@typescript-eslint/no-require-imports': 'off' }
  }
])
