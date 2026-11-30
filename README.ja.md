[English](README.md) | **日本語**

[![npm version](https://badge.fury.io/js/%40munierujp%2Feslint-config-typescript.svg)](https://badge.fury.io/js/%40munierujp%2Feslint-config-typescript)
[![lint](https://github.com/munierujp/eslint-config-typescript/actions/workflows/lint.yml/badge.svg)](https://github.com/munierujp/eslint-config-typescript/actions/workflows/lint.yml)

# @munierujp/eslint-config-typescript

[neostandard](https://github.com/neostandard/neostandard)をベースにした、TypeScriptとJavaScript向けのESLint Flat Configです。

## ✅ 動作要件

- Node.js `^22.13.0 || >=24`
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
import munieru from '@munierujp/eslint-config-typescript'

export default munieru()
```

### CommonJS

`eslint.config.js`（`"type": "commonjs"`または`type`未指定の場合）または`eslint.config.cjs`に記述します。

```javascript
const { default: munieru } = require('@munierujp/eslint-config-typescript')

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
import munieru from '@munierujp/eslint-config-typescript'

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
import munieru from '@munierujp/eslint-config-typescript'
import vue from 'eslint-plugin-vue'

export default [
  ...munieru({ filesJs: ['**/*.vue'] }),
  ...vue.configs['flat/recommended']
]
```

JavaScriptのコンポーネントを[@nuxt/eslint](https://nuxt.com/modules/eslint)で検査する場合は、この設定を先頭に追加します。`nuxt.config.*`の`eslint.config.standalone`は標準の`true`を維持してください。Nuxt側のJavaScript・TypeScript・Vueの基本設定を有効にするオプションで、この例に必要なVue用パーサーも含まれています。

```javascript
import munieru from '@munierujp/eslint-config-typescript'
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
| [eslint-plugin-unicorn](https://github.com/sindresorhus/eslint-plugin-unicorn) | ベストプラクティスに関する追加の検査。v72を使用。 |

neostandard経由で、[typescript-eslint](https://github.com/typescript-eslint/typescript-eslint)・[@stylistic/eslint-plugin](https://github.com/eslint-stylistic/eslint-stylistic)・[eslint-plugin-n](https://github.com/eslint-community/eslint-plugin-n)・[eslint-plugin-promise](https://github.com/eslint-community/eslint-plugin-promise)も使用しています。

## 🚚 v47からの移行

- `.eslintrc.*`を`eslint.config.*`に置き換え、上記の例のように`munieru()`を呼び出してください。
- `@eslint-recommended/eslint-config-typescript`と、旧設定のためだけに導入していたプラグインを削除してください。
- 型情報を使う検査と、独自のimport整列・改行ルールは含まれなくなりました。不要になった上書き設定を削除してください。
- `.eslintignore`のパターンを、単独の`{ ignores: [...] }`設定オブジェクトに移してください。

## 🧑‍💻 開発

開発時は、nvmで`.nvmrc`のNode.jsを選択し、Corepackで`package.json`に固定したnpmを使用します。Node.jsの選択後にCorepackを準備してください。

```sh
nvm install
nvm use
npm install --global corepack@0.36.0 --ignore-scripts
corepack enable npm
corepack install
npm ci
```

Corepackが`packageManager`に指定したnpm 11.17.0を選択し、`devEngines`が異なるnpmでの実行をエラーにします。CIもNode.js 22・24・26で同じ準備を行います。このツールの指定はこのリポジトリの開発用で、パッケージをインストールする利用先には適用されません。

このリポジトリの`.npmrc`は、ライフサイクルスクリプトを無効にし、新しい依存を完全一致のバージョンで保存し、依存解決に公開後7日間の待機期間を設けています。

`ignore-scripts=true`ではライフサイクルフックが自動実行されないため、未公開のバージョンを公開するときは次のコマンドを使います。lint・テスト・型チェックを明示的に実行し、すべて成功してから公開します。

```sh
npm run release
```

公開直後のパッケージを別の利用先プロジェクトで検証するときは、そのインストールだけ対象パッケージを待機期間から除外します: `npm install --no-save --package-lock=false --min-release-age-exclude=@munierujp/eslint-config-typescript @munierujp/eslint-config-typescript@VERSION`（npm 11.17.0）。対象パッケージが依存するパッケージには引き続き待機期間が適用されます。

## 🔗 関連パッケージ

- [@munierujp/eslint-config](https://www.npmjs.com/package/@munierujp/eslint-config)
