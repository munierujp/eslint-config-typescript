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
