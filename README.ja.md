[English](README.md) | **日本語**

[![npm version](https://badge.fury.io/js/%40munierujp%2Feslint-config-typescript.svg)](https://badge.fury.io/js/%40munierujp%2Feslint-config-typescript)
[![lint](https://github.com/munierujp/eslint-config-typescript/actions/workflows/lint.yml/badge.svg)](https://github.com/munierujp/eslint-config-typescript/actions/workflows/lint.yml)

# @munierujp/eslint-config-typescript

[neostandard](https://github.com/neostandard/neostandard)をベースにした、TypeScriptとJavaScript向けのESLint Flat Configです。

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

export default munieru()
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
| `filesJs` | `[]` | JavaScriptとJSDocのルールを適用する追加のファイル。例: `['**/*.vue']`。 |
| `filesTs` | `[]` | TypeScriptとTSDocのルールを適用する追加のファイル。例: `['**/*.vue']`。 |
| `jsx` | `false` | JSXのルールを有効にし、`.jsx`・`.tsx`を対象に追加します。 |

ルールの上書きや除外パターンの追加には、独自のFlat Configを組み合わせます。ルールを上書きする設定は`...munieru()`の後に配置してください。

```javascript
import { munieru } from '@munierujp/eslint-config-typescript'

export default [
  { ignores: ['dist/**'] },
  ...munieru(),
  { files: ['**/*.ts'], rules: { 'no-console': 'warn' } }
]
```

### Vue / Nuxt

コンポーネント形式のファイルを扱う場合は、この設定の後にフレームワークのパーサー設定を配置します。JavaScriptのコンポーネントには`filesJs`、TypeScriptのコンポーネントには`filesTs`を指定してください。構文解析やテンプレートの検査はフレームワーク側の設定が提供します。[Vueのパーサー設定](https://eslint.vuejs.org/user-guide/#how-to-use-a-custom-parser)も参照してください。

JavaScriptのVueプロジェクトで、`eslint-plugin-vue`を導入済みの場合:

```javascript
import { munieru } from '@munierujp/eslint-config-typescript'
import vue from 'eslint-plugin-vue'

export default [
  ...munieru({ filesJs: ['**/*.vue'] }),
  ...vue.configs['flat/recommended']
]
```

JavaScriptのコンポーネントを[@nuxt/eslint](https://nuxt.com/modules/eslint)で検査する場合は、この設定を先頭に追加します。`nuxt.config.*`の`eslint.config.standalone`は標準の`true`を維持してください。Nuxt側のJavaScript・TypeScript・Vueの基本設定を有効にするオプションで、この例に必要なVue用パーサーも含まれています。

```javascript
import { munieru } from '@munierujp/eslint-config-typescript'
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt().prepend(
  ...munieru({ filesJs: ['**/*.vue'] })
)
```

TypeScriptのコンポーネントには、`filesJs`を`filesTs`に置き換えて`munieru({ filesTs: ['**/*.vue'] })`を指定してください。混在するプロジェクトでは、それぞれに異なるパターンを指定します（例: `filesJs: ['components/js/**/*.vue']`と`filesTs: ['components/ts/**/*.vue']`）。パターンはファイルを選択するもので、`<script lang>`属性を判別するものではありません。

[JavaScriptのVueサンプル](example/vue/js/example.vue)と[TypeScriptのVueサンプル](example/vue/ts/example.vue)も参照してください。このリポジトリで`npm run lint`を実行すると、[eslint.config.js](eslint.config.js)の設定で両方を検査できます。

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

## 🚚 v50からの移行

- eslint-plugin-unicornをv74からv75へ更新しました。推奨ルールの更新により既存コードで新しい指摘が出る場合があるため、更新後にlintを実行してください。

## 🚚 v49からの移行

- eslint-plugin-jsdocをv65、eslint-plugin-unicornをv74へ更新しました。同梱する推奨ルールにより既存コードで新しい指摘が出る場合があるため、更新後のlint結果を確認してください。

## 🚚 v48からの移行

- Node.jsを`^22.22.2 || >=24.15.0`へ更新してください。
- デフォルトインポートをnamed exportへ変更してください: `import { munieru } from '@munierujp/eslint-config-typescript'`。
- CommonJSでは`const { munieru } = require('@munierujp/eslint-config-typescript')`を使用してください。
- eslint-plugin-jsdocとeslint-plugin-unicornの更新により、同梱する推奨ルールが変わるため、更新後のlint結果を確認してください。

## 🚚 v47からの移行

- `.eslintrc.*`を`eslint.config.*`に置き換え、上記の例のように`munieru()`を呼び出してください。
- `@eslint-recommended/eslint-config-typescript`と、旧設定のためだけに導入していたプラグインを削除してください。
- 型情報を使う検査と、独自のimport整列・改行ルールは含まれなくなりました。不要になった上書き設定を削除してください。
- `.eslintignore`のパターンを、単独の`{ ignores: [...] }`設定オブジェクトに移してください。

## 🧑‍💻 開発

開発環境の準備・検証・リリース手順は[CONTRIBUTING.ja.md](CONTRIBUTING.ja.md)を参照してください。

## 🔗 関連パッケージ

- [@munierujp/eslint-config](https://www.npmjs.com/package/@munierujp/eslint-config)
