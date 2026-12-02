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

### 秘密情報の検査

`npm run lint`はESLintと`npm run lint:secrets`を実行します。CIもNode.js 22・24・26で同じ検証を行い、`npm run release`も公開前に実行します。

```sh
npm run lint:eslint
npm run lint:secrets
```

Secretlint 14に組み込まれた公式推奨プリセットを`.secretlintrc.json`で指定します。プリセットの別途インストールは不要です。Secretlintは開発依存であり、公開するESLint設定には含まれません。

引用符で囲んだ`**/*`は、`.github`などの隠しファイル・ディレクトリも対象にします。`--no-gitignore`により、ローカルの`.env`などGitで無視するファイルも検査します。`node_modules`・Git内部データ・Secretlint自体の設定・除外ファイルは標準で除外されます。追加の除外設定はなく、生成物が存在する場合も検査します。検査対象は現在の作業ツリーで、Git履歴は含みません。

誤検知の場合は、まず無害なダミー値であることを確認します。Secretlintの無効化コメントで対象ルールと行を限定し、理由を併記してください。ファイル単位の除外が必要になった場合のみ、`.secretlintignore`を作成して理由のコメントとともに追加し、ルール全体の無効化は避けます。現在、誤検知による例外はありません。検出テストに実在の認証情報を使わないでください。

### GitHub Actionsワークフローの検査

actionlintは `.github/workflows/*.yml` を対象に、GitHub Actions固有の構文、式、ジョブ・ステップの設定を検査します。汎用YAMLのlintとは別の検査です。CIではPR、`main` へのpush、手動実行を契機に、Node.jsのマトリクスとは独立して1回実行します。

ローカルでCIと同じ固定イメージを使うには、リポジトリのルートで次のコマンドを実行します。

```sh
docker run --rm -v "${PWD}:/repo:ro" -w /repo \
  rhysd/actionlint:1.7.12@sha256:b1934ee5f1c509618f2508e6eb47ee0d3520686341fec936f3b79331f9315667
```

## 🚀 リリース

`ignore-scripts=true`ではライフサイクルフックが自動実行されないため、未公開のバージョンを公開するときは次のコマンドを使います。lint・テスト・型チェックを明示的に実行し、すべて成功してから公開します。

```sh
npm run release
```

公開直後のパッケージを別の利用先プロジェクトで検証するときは、そのインストールだけ対象パッケージを待機期間から除外します: `npm install --no-save --package-lock=false --min-release-age-exclude=@munierujp/eslint-config-typescript @munierujp/eslint-config-typescript@VERSION`（npm 11.17.0）。対象パッケージが依存するパッケージには引き続き待機期間が適用されます。
