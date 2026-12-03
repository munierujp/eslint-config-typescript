[English](README.md) | **日本語**

[![npm version](https://img.shields.io/npm/v/@munierujp/eslint-config-typescript)](https://www.npmjs.com/package/@munierujp/eslint-config-typescript)
[![typecheck](https://github.com/munierujp/eslint-config-typescript/actions/workflows/typecheck.yml/badge.svg)](https://github.com/munierujp/eslint-config-typescript/actions/workflows/typecheck.yml)
[![eslint](https://github.com/munierujp/eslint-config-typescript/actions/workflows/eslint.yml/badge.svg)](https://github.com/munierujp/eslint-config-typescript/actions/workflows/eslint.yml)
[![secretlint](https://github.com/munierujp/eslint-config-typescript/actions/workflows/secretlint.yml/badge.svg)](https://github.com/munierujp/eslint-config-typescript/actions/workflows/secretlint.yml)
[![lockfile-lint](https://github.com/munierujp/eslint-config-typescript/actions/workflows/lockfile-lint.yml/badge.svg)](https://github.com/munierujp/eslint-config-typescript/actions/workflows/lockfile-lint.yml)
[![actionlint](https://github.com/munierujp/eslint-config-typescript/actions/workflows/actionlint.yml/badge.svg)](https://github.com/munierujp/eslint-config-typescript/actions/workflows/actionlint.yml)

# @munierujp/eslint-config-typescript

ムニエルによるTypeScriptとJavaScript向けのESLint Flat Configです。

## 移行

> [!IMPORTANT]
> このパッケージは[@munierujp/eslint-config](https://github.com/munierujp/eslint-config/blob/main/README.ja.md)に統合されました。依存パッケージを切り替え、ESLint設定ファイルの読み込み先を変更してください。TypeScriptファイルを引き続き検査するには`ts: true`を指定します。TSXを使う場合は`jsx: true`も残してください。

```sh
npm install -D @munierujp/eslint-config
npm uninstall @munierujp/eslint-config-typescript
```

```javascript
import { munieru } from '@munierujp/eslint-config'

export default munieru({ ts: true })
```

## ✅ 動作要件

- Node.js `^22.22.2 || >=24.15.0`
- ESLint `^10.4.0`
- TypeScript `>=4.8.4 <6.1.0`（[対応範囲](https://typescript-eslint.io/users/dependency-versions/#typescript)）

## ⬇️ インストール

npm:

```sh
npm i -D @munierujp/eslint-config-typescript
```

Yarn:

```sh
yarn add -D @munierujp/eslint-config-typescript
```

pnpm:

```sh
pnpm add -D @munierujp/eslint-config-typescript
```

既存のESLintとTypeScriptが上記の要件を満たしていれば、そのまま利用できます。未導入の場合は別途インストールしてください。プラグインはこのパッケージに含まれています。

## 📖 使い方

### ES Modules

`eslint.config.js`（`"type": "module"`の場合）または`eslint.config.mjs`に記述します。

```javascript
import { munieru } from '@munierujp/eslint-config-typescript'

const config = munieru()

export default config
```

### CommonJS

`eslint.config.js`（`"type": "commonjs"`または`type`未指定の場合）または`eslint.config.cjs`に記述します。

```javascript
const { munieru } = require('@munierujp/eslint-config-typescript')

module.exports = munieru()
```

ESLintで追加の準備を行った場合のTypeScript形式など、その他の[設定ファイル形式](https://eslint.org/docs/latest/use/configure/configuration-files)も利用できます。

## ⚙️ オプションとカスタマイズ

`npx eslint .`で実行します。型情報や`tsconfig.json`なしで、標準では`.js`・`.mjs`・`.cjs`・`.ts`・`.mts`・`.cts`を検査できます。`jsx: true`を指定すると`.jsx`・`.tsx`も対象になります。JavaScriptにはJSDoc、TypeScriptにはTSDocに対応した検査を適用します。ドキュメントの問題は警告として報告します。

`filesJs`はneostandardの[`files`オプション](https://github.com/neostandard/neostandard#configuration-options)に、`filesTs`は同名のオプションに渡されます。JSXは標準では無効です。`munieru({ jsx: true })`で有効にできます。

| オプション | デフォルト | 説明 |
| --- | --- | --- |
| `filesJs` | `[]` | JavaScriptとJSDocのルールを適用する追加のファイル。 |
| `filesTs` | `[]` | TypeScriptとTSDocのルールを適用する追加のファイル。 |
| `jsx` | `false` | JSXのルールを有効にし、`.jsx`・`.tsx`を対象に追加します。 |

ルールの上書きや除外パターンの追加には、独自のFlat Configを組み合わせます。ルールを上書きする設定は`...munieru()`の後に配置してください。

```javascript
import { munieru } from '@munierujp/eslint-config-typescript'

const config = [
  { ignores: ['dist/**'] },
  ...munieru(),
  { files: ['**/*.ts'], rules: { 'no-console': 'warn' } }
]

export default config
```

## 🧩 使用している設定とプラグイン

| パッケージ | 役割 |
| --- | --- |
| [neostandard](https://github.com/neostandard/neostandard) | JavaScript・TypeScriptの基本ルールとコードスタイル。 |
| [@eslint-community/eslint-plugin-eslint-comments](https://github.com/eslint-community/eslint-plugin-eslint-comments) | ESLintの制御コメントを検査。 |
| [eslint-plugin-jsdoc](https://github.com/gajus/eslint-plugin-jsdoc) | JavaScriptのJSDocと、TypeScriptのTSDocに対応した検査。 |
| [eslint-plugin-tsdoc](https://github.com/microsoft/tsdoc/tree/main/eslint-plugin) | TypeScriptのTSDoc構文を検査。 |
| [eslint-plugin-sonarjs](https://github.com/SonarSource/SonarJS) | バグの候補やコードの複雑さを検査。 |
| [eslint-plugin-unicorn](https://github.com/sindresorhus/eslint-plugin-unicorn) | ベストプラクティスに関する追加の検査。 |

現在の依存バージョンの範囲は[`package.json`](package.json)、リポジトリの検証で使用する正確なバージョンは[`package-lock.json`](package-lock.json)を参照してください。

neostandard経由で、[typescript-eslint](https://github.com/typescript-eslint/typescript-eslint)・[@stylistic/eslint-plugin](https://github.com/eslint-stylistic/eslint-stylistic)・[eslint-plugin-n](https://github.com/eslint-community/eslint-plugin-n)・[eslint-plugin-promise](https://github.com/eslint-community/eslint-plugin-promise)も使用しています。

## 🧑‍💻 開発

開発環境の準備・検証・リリース手順は[CONTRIBUTING.ja.md](CONTRIBUTING.ja.md)を参照してください。

## 🔗 関連パッケージ

- [@munierujp/eslint-config](https://www.npmjs.com/package/@munierujp/eslint-config)
