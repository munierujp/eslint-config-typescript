[English](CONTRIBUTING.md) | **日本語**

# コントリビューションガイド

## 🧑‍💻 開発環境

開発時は、nvmで`.nvmrc`のNode.jsを選択し、Corepackで`package.json`に固定したnpmを使用します。Node.jsの選択後にCorepackを準備してください。

```sh
nvm install
nvm use
npm install --global corepack --ignore-scripts
corepack enable npm
corepack install
npm ci
```

Corepackが`packageManager`に指定したnpm 11.17.0を選択し、`devEngines`が異なるnpmでの実行をエラーにします。CIもNode.js 22・24・26で同じ準備を行います。このツールの指定はこのリポジトリの開発用で、パッケージをインストールする利用先には適用されません。

このリポジトリの`.npmrc`は、ライフサイクルスクリプトを無効にし、新しい依存を完全一致のバージョンで保存し、依存解決に公開後7日間の待機期間を設けています。

## 🧩 設定の構成と拡張方針

[@antfu/eslint-config](https://github.com/antfu/eslint-config/tree/main/src)を参考に、公開APIと設定の実装を分離しています。

| ファイル | 責務 |
| --- | --- |
| `index.js` | パッケージルートから公開する関数の再公開。 |
| `factory.js` | `munieru()` の入口。現在はJS／TS向けの設定を組み立てる関数に処理を委譲します。 |
| `configs/javascript.js` | neostandardと追加プラグインを組み合わせ、JS／TS・JSDoc／TSDoc・CommonJSの設定を生成します。 |
| `globs.js` | 標準の対象ファイルパターン。 |
| `index.d.ts` | 公開APIの型定義。 |

`configs/`や`globs.js`の関数・定数は内部実装です。内部の分割を理由に公開APIへ追加せず、公開する関数はルートのnamed exportにまとめます。既存の `Options` と同期的な `munieru(): Linter.Config[]`、ESM／CommonJSでの利用を維持します。`filesJs`／`filesTs` は標準対象への追加であり、置き換えではありません。各呼び出しで新しい設定を生成し、引数や共有パターンを書き換えないようにします。

追加形式のプリセットは利用者が明示的に呼び出す独立した関数とし、`munieru()` の標準対象には自動追加しません。JSON／JSONC／JSON5用の `json()` は [#368](https://github.com/munierujp/eslint-config-typescript/issues/368) で実装し、`munieru` と同じルートから公開する方針です。現時点では利用できません。

小規模な同梱プリセットに必要なプラグインは通常の `dependencies` に含め、静的importを基本とします。ESLint・TypeScriptなど利用先と共有する基盤は `peerDependencies` とします。プリセットを呼ばない場合に省略されるのは設定の適用であり、依存のインストールやモジュールの読み込みではありません。任意機能の依存を利用先に追加させる必要がある場合は、optionalなpeer依存と、未導入でもルートimportが失敗しない読み込み方をセットで別途設計します。動的importや非同期API、サブパスを追加する場合も互換性を評価します。

内部ファイルを追加したら、`package.json` の `files` と `tsconfig.json` の対象を確認してください。`npm pack --dry-run` で配布内容を確認し、分割を変更した場合は実際のtarballからESM／CommonJSの読み込みと型解決も検証します。ルール・既定値の変更は、構成の整理と分けて扱います。

## ✅ 検証

```sh
npm run lint
npm test
npm run typecheck
```

## 🚀 リリース

`ignore-scripts=true`ではライフサイクルフックが自動実行されないため、未公開のバージョンを公開するときは次のコマンドを使います。lint・テスト・型チェックを明示的に実行し、すべて成功してから公開します。

```sh
npm run release
```

公開直後のパッケージを別の利用先プロジェクトで検証するときは、そのインストールだけ対象パッケージを待機期間から除外します: `npm install --no-save --package-lock=false --min-release-age-exclude=@munierujp/eslint-config-typescript @munierujp/eslint-config-typescript@VERSION`（npm 11.17.0）。対象パッケージが依存するパッケージには引き続き待機期間が適用されます。
