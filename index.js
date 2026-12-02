// @ts-check

import comments from '@eslint-community/eslint-plugin-eslint-comments/configs'
import { defineConfig } from 'eslint/config'
import jsdoc from 'eslint-plugin-jsdoc'
import sonarjs from 'eslint-plugin-sonarjs'
import tsdoc from 'eslint-plugin-tsdoc'
import unicorn from 'eslint-plugin-unicorn'
import { neostandard } from 'neostandard'

/**
 * @param {import('./index.d.ts').Options} [options] - Options for file matching and JSX support.
 * @returns {import('eslint').Linter.Config[]} A flat config array to combine with the project's ESLint configuration.
 */
export function munieru ({ filesJs = [], filesTs = [], jsx = false } = {}) {
  const jsFiles = ['**/*.{js,mjs,cjs}', ...(jsx ? ['**/*.jsx'] : []), ...filesJs]
  const tsFiles = ['**/*.{ts,mts,cts}', ...(jsx ? ['**/*.tsx'] : []), ...filesTs]

  return defineConfig([
    {
      name: '@munierujp/typescript/base',
      files: [...jsFiles, ...tsFiles],
      extends: [
        ...neostandard({ ts: true, files: filesJs, filesTs: tsFiles, noJsx: !jsx }),
        comments.recommended,
        sonarjs.configs.recommended,
        unicorn.configs.recommended
      ],
      // Override neostandard's ES2022 setting to allow the latest syntax ESLint supports.
      languageOptions: { ecmaVersion: 'latest' },
      rules: {
        // Reviewed the Unicorn rule overrides through v80.
        // Filename casing depends on the contents, such as lower camel case for functions and upper camel case for classes.
        'unicorn/filename-case': 'off',
        // Allow Array.prototype.forEach() when it suits the iteration.
        'unicorn/no-for-each': 'off',
        // Allow explicit undefined values.
        'unicorn/no-useless-undefined': 'off',
        // Allow numeric separators such as 1_000 where they improve readability.
        'unicorn/numeric-separators-style': 'off',
        // Allow different DOM lookup methods depending on the selector.
        'unicorn/prefer-query-selector': 'off',
        // Allow Array.from() where it makes sense.
        'unicorn/prefer-spread': 'off',
        // Allow common abbreviations to keep names concise.
        'unicorn/name-replacements': 'off',
        // Allow short block comments and JSDoc on a single line.
        'unicorn/single-line-block-comment-style': 'off',
        // Allow the leading asterisks commonly used in JSDoc and TSDoc.
        'unicorn/no-asterisk-prefix-in-documentation-comments': 'off',
        // Use braces around switch cases only when needed.
        'unicorn/switch-case-braces': ['error', 'avoid'],
        // Allow repeated string literals when a shared constant would add little value.
        'sonarjs/no-duplicate-string': 'off'
      }
    },
    {
      name: '@munierujp/typescript/jsdoc',
      files: jsFiles,
      extends: [jsdoc.configs['flat/recommended']]
    },
    {
      name: '@munierujp/typescript/tsdoc',
      files: tsFiles,
      extends: [jsdoc.configs['flat/recommended-tsdoc']],
      plugins: { tsdoc },
      rules: { 'tsdoc/syntax': 'warn' }
    },
    {
      name: '@munierujp/typescript/commonjs',
      files: ['**/*.{cjs,cts}'],
      // Override neostandard's module setting to parse these files as CommonJS.
      languageOptions: { sourceType: 'commonjs' },
      rules: {
        // Allow CommonJS files to keep using CommonJS syntax.
        'unicorn/prefer-module': 'off'
      }
    }
  ])
}
