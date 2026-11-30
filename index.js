// @ts-check

import { fixupConfigRules } from '@eslint/compat'
import comments from '@eslint-community/eslint-plugin-eslint-comments/configs'
import { defineConfig } from 'eslint/config'
import jsdoc from 'eslint-plugin-jsdoc'
import sonarjs from 'eslint-plugin-sonarjs'
import tsdoc from 'eslint-plugin-tsdoc'
import unicorn from 'eslint-plugin-unicorn'
import { neostandard } from 'neostandard'

/**
 * @param {import('./index.d.ts').Options} [options] - 対象ファイルとJSXの設定
 * @returns {import('eslint').Linter.Config[]} 利用先の設定と組み合わせるFlat Config
 */
export default function createConfig ({ filesJs = [], filesTs = [], jsx = false } = {}) {
  const jsFiles = ['**/*.{js,mjs,cjs}', ...jsx ? ['**/*.jsx'] : [], ...filesJs]
  const tsFiles = ['**/*.{ts,mts,cts}', ...jsx ? ['**/*.tsx'] : [], ...filesTs]

  return defineConfig([
    {
      name: '@munierujp/typescript/base',
      files: [...jsFiles, ...tsFiles],
      extends: [
        ...neostandard({ ts: true, files: filesJs, filesTs: tsFiles, noJsx: !jsx }),
        comments.recommended,
        sonarjs.configs.recommended,
        // 確認済みのv53のルールを維持し、旧APIをESLint 10向けに補完する
        ...fixupConfigRules(unicorn.configs['flat/recommended'])
      ],
      // neostandardのES2022指定を上書きし、ESLintが対応する最新構文を利用可能にする
      languageOptions: { ecmaVersion: 'latest' },
      rules: {
        // v53の実装がESLint 10のContext APIと互換性を持たず例外になるため無効化
        'unicorn/expiring-todo-comments': 'off',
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
      // neostandardのmodule指定を上書きし、CommonJSとして解析する
      languageOptions: { sourceType: 'commonjs' },
      rules: {
        // CommonJSファイルではES Modulesへの変換を要求しないので無効化
        'unicorn/prefer-module': 'off'
      }
    }
  ])
}
