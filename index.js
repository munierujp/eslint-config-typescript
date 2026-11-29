// @ts-check

import { fixupPluginRules } from '@eslint/compat'
import comments from '@eslint-community/eslint-plugin-eslint-comments/configs'
import { defineConfig } from 'eslint/config'
import importNewlines from 'eslint-plugin-import-newlines'
import importX from 'eslint-plugin-import-x'
import jsdoc from 'eslint-plugin-jsdoc'
import sonarjs from 'eslint-plugin-sonarjs'
import tsdoc from 'eslint-plugin-tsdoc'
import unicorn from 'eslint-plugin-unicorn'
import {
  neostandard,
  plugins
} from 'neostandard'

/**
 * @param {import('./index.d.ts').Options} [options] - 対象ファイルとJSXの設定
 * @returns {import('eslint').Linter.Config[]} 利用先の設定と組み合わせるFlat Config
 */
export default function createConfig ({ filesTs = [], noJsx = false } = {}) {
  const jsFiles = ['**/*.{js,mjs,cjs}', ...noJsx ? [] : ['**/*.jsx']]
  const tsFiles = ['**/*.{ts,mts,cts}', ...noJsx ? [] : ['**/*.tsx'], ...filesTs]
  const files = [...jsFiles, ...tsFiles]
  const tseslint = plugins['typescript-eslint']

  return defineConfig([
    {
      name: '@munierujp/typescript/base',
      files,
      extends: [
        ...neostandard({ ts: true, filesTs: tsFiles, noJsx }),
        comments.recommended,
        sonarjs.configs.recommended,
        unicorn.configs.recommended
      ],
      languageOptions: { ecmaVersion: 'latest' },
      linterOptions: { reportUnusedDisableDirectives: 'error' },
      plugins: {
        // 旧APIを使う改行ルールをESLint 9・10の両方で利用する
        'import-newlines': fixupPluginRules(importNewlines),
        'import-x': importX
      },
      rules: {
        // ファイル名のケースはものによって異なる（関数はローワーキャメルケース、クラスはアッパーキャメルケースなど）ので無効化
        'unicorn/filename-case': 'off',
        // Array.prototype.forEach() を使うのは理にかなっているので無効化
        'unicorn/no-array-for-each': 'off',
        // undefinedを明示的に書くのは理にかなっているので無効化
        'unicorn/no-useless-undefined': 'off',
        // 数値を 1_000 のように書くと読みやすいケースもあるもののそうではないケースもあるので無効化
        'unicorn/numeric-separators-style': 'off',
        // セレクタによって要素の取得メソッドを使いわけるのは理にかなっているので無効化
        'unicorn/prefer-query-selector': 'off',
        // Array.from() を使うのは理にかなっているので無効化
        'unicorn/prefer-spread': 'off',
        // 一般的に定着しているような略語を省略せずに書くのは冗長なので無効化
        'unicorn/prevent-abbreviations': 'off',
        // switch文のcase節を常にブロックにするのは冗長なので必要なときのみブロックにする
        'unicorn/switch-case-braces': ['error', 'avoid'],
        // 同じ文字列だからといって必ずしも共通化すべきとは限らないので無効化
        'sonarjs/no-duplicate-string': 'off',
        // 標準のソートを無効化
        'sort-imports': 'off',
        // アルファベット順にソート
        'import-x/order': ['error', {
          alphabetize: { order: 'asc', caseInsensitive: true }
        }],
        // 項目ごとに改行を強制
        'import-newlines/enforce': ['error', { items: 1, semi: false }]
      }
    },
    {
      name: '@munierujp/typescript/javascript-docs',
      files: jsFiles,
      extends: [jsdoc.configs['flat/recommended']]
    },
    {
      name: '@munierujp/typescript/typescript',
      files: tsFiles,
      extends: [
        ...tseslint.configs.recommended.map(config => ({ ...config, files: tsFiles })),
        jsdoc.configs['flat/recommended-tsdoc']
      ],
      plugins: { tsdoc },
      rules: { 'tsdoc/syntax': 'warn' }
    },
    {
      name: '@munierujp/typescript/commonjs',
      files: ['**/*.{cjs,cts}'],
      languageOptions: { sourceType: 'commonjs' },
      rules: {
        // CommonJSファイルではES Modulesへの変換を要求しないので無効化
        'unicorn/prefer-module': 'off',
        // CommonJSファイルではrequire()を使うので無効化
        '@typescript-eslint/no-require-imports': 'off'
      }
    }
  ])
}
