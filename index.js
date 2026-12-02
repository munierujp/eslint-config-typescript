// @ts-check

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
export function munieru ({ filesJs = [], filesTs = [], jsx = false } = {}) {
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
        unicorn.configs.recommended
      ],
      // neostandardのES2022指定を上書きし、ESLintが対応する最新構文を利用可能にする
      languageOptions: { ecmaVersion: 'latest' },
      rules: {
        // Unicornの無効化・調整するルールはv76まで確認済み
        // ファイル名のケースはものによって異なる（関数はローワーキャメルケース、クラスはアッパーキャメルケースなど）ので無効化
        'unicorn/filename-case': 'off',
        // Array.prototype.forEach() を使うのは理にかなっているので無効化
        'unicorn/no-for-each': 'off',
        // undefinedを明示的に書くのは理にかなっているので無効化
        'unicorn/no-useless-undefined': 'off',
        // 数値を 1_000 のように書くと読みやすいケースもあるもののそうではないケースもあるので無効化
        'unicorn/numeric-separators-style': 'off',
        // セレクタによって要素の取得メソッドを使いわけるのは理にかなっているので無効化
        'unicorn/prefer-query-selector': 'off',
        // Array.from() を使うのは理にかなっているので無効化
        'unicorn/prefer-spread': 'off',
        // 一般的に定着しているような略語を省略せずに書くのは冗長なので無効化
        'unicorn/name-replacements': 'off',
        // 短いブロックコメントやJSDocを1行で書くのは理にかなっているので無効化
        'unicorn/single-line-block-comment-style': 'off',
        // JSDocとTSDocで一般的な行頭のアスタリスクを許可する
        'unicorn/no-asterisk-prefix-in-documentation-comments': 'off',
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
      name: '@munierujp/typescript/eslint-config',
      files: ['**/eslint.config.{js,mjs,ts,mts}'],
      // 設定ファクトリーの戻り値をそのままエクスポートできるようにする
      rules: { 'unicorn/no-top-level-side-effects': 'off' }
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
