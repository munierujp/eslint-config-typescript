[English](CONTRIBUTING.md) | **日本語**

# コントリビューションガイド

## 🧑‍💻 開発環境

開発時は、[nvm](https://github.com/nvm-sh/nvm)で`.nvmrc`の[Node.js](https://nodejs.org/ja)を選択し、[Corepack](https://github.com/nodejs/corepack)で`package.json`に固定した[npm](https://docs.npmjs.com/)を使用します。Node.jsの選択後にCorepackを準備してください。

```sh
nvm install
nvm use
npm install --global corepack --ignore-scripts
corepack enable npm
corepack install
npm ci
```

Corepackが`packageManager`に固定したnpmバージョンを選択し、`devEngines`が異なるnpmでの実行をエラーにします。CIでNode.jsを使うワークフローも同じ方法でnpmを準備します。このツールの指定はこのリポジトリの開発用です。

このリポジトリの`.npmrc`は、ライフサイクルスクリプトを無効にし、新しい依存を完全一致のバージョンで保存し、依存解決に公開後7日間の待機期間を設けています。

## ✅ 検証

```sh
npm run lint
npm test
npm run typecheck
```

`npm run lint`は[ESLint](https://eslint.org/)、[Secretlint](https://github.com/secretlint/secretlint)、[lockfile-lint](https://github.com/lirantal/lockfile-lint)を実行します。CIでは、`eslint`ワークフローがNode.js 22・24・26でESLintとテストを実行し、`typecheck`ワークフローが同じバージョンで型を検査します。`secretlint`と`lockfile-lint`は、それぞれ`.nvmrc`に指定されたNode.jsで実行します。`npm run release`は公開前にlint・テスト・型チェックを実行します。

### 設定ファイルの検査

`npm run lint:eslint`は、JSONとJSONCに[eslint-plugin-jsoncの推奨ルール](https://ota-meshi.github.io/eslint-plugin-jsonc/user-guide/)を適用します。`*.jsonc`、`tsconfig.json`、`.github/renovate.json`ではコメントを許可します。`package.json`を含むその他の`*.json`には厳密なJSON構文を適用します。自動生成される`package-lock.json`はlockfile-lintで検査します。

ルートの`package.json`には[eslint-plugin-package-jsonの推奨ルール](https://eslint-plugin-package-json.dev/getting-started/#recommended-config)も適用し、必須のメタデータ、依存関係の宣言、`scripts`などの項目内の並び順を検査します。

`*.yml`と`*.yaml`には[eslint-plugin-ymlの推奨ルール](https://ota-meshi.github.io/eslint-plugin-yml/user-guide/)を適用します。`.github/workflows/`などの隠しディレクトリ内のファイルも対象です。GitHub Actions固有の構文はactionlintワークフローで検査します。

### 秘密情報の検査

```sh
npm run lint:eslint
npm run lint:secrets
```

Secretlint 14に組み込まれた公式推奨プリセットを`.secretlintrc.json`で指定します。プリセットの別途インストールは不要です。Secretlintは開発依存であり、公開するESLint設定には含まれません。

引用符で囲んだ`**/*`は、`.github`などの隠しファイル・ディレクトリも対象にします。`--no-gitignore`により、ローカルの`.env`など[Git](https://git-scm.com/)で無視するファイルも検査します。`node_modules`・Git内部データ・Secretlint自体の設定・除外ファイルは標準で除外されます。追加の除外設定はなく、生成物が存在する場合も検査します。検査対象は現在の作業ツリーで、Git履歴は含みません。

誤検知の場合は、まず無害なダミー値であることを確認します。Secretlintの無効化コメントで対象ルールと行を限定し、理由を併記してください。ファイル単位の除外が必要になった場合のみ、`.secretlintignore`を作成して理由のコメントとともに追加し、ルール全体の無効化は避けます。現在、誤検知による例外はありません。検出テストに実在の認証情報を使わないでください。

### ロックファイルの検査

```sh
npm run lint:lockfile
```

lockfile-lintは、`package-lock.json`に記録された依存の取得元URLがHTTPSでnpm公式レジストリ（`registry.npmjs.org`）を指すことを確認します。ホスト名が空のURLを拒否し、レジストリのURLとパッケージ名が一致するかを検査します。厳密な整合性検査では、レジストリから取得する依存にBase64でエンコードした完全なSHA-512ダイジェストが必要です。`npm ci`はダウンロードしたパッケージの内容を記録済みのダイジェストと照合します。

### GitHub Actionsワークフローの検査

[actionlint](https://github.com/rhysd/actionlint)は `.github/workflows/*.yml` を対象に、[GitHub Actions](https://docs.github.com/ja/actions)固有の構文、式、ジョブ・ステップの設定を検査します。汎用YAMLのlintとは別の検査です。CIではPR、`main` へのpush、手動実行を契機に、Node.jsのマトリクスとは独立して1回実行します。

手動で検査するには、リポジトリの **Actions** タブで **actionlint** を選び、**Run workflow** を実行します。

## ドキュメントとコントリビューション

インストール・設定・アップグレードの手順は、READMEやリリースノートで英語で読めるようにします。

IssueとPRのタイトル・本文はどの言語で書いても構いません。利用者に必要な回避策やその他の情報は、英語のREADMEやリリースノートに要点を記載します。

コミットメッセージは英語で書きます。Squash mergeで作成するコミットも同様です。

## 🚀 リリース

GitHub Releaseのタイトルにはバージョンタグ（例：`v55.0.0`）を使い、リリースノートは英語で書きます。自動生成したノートを使う場合は、英語以外のPRタイトルを英語の要約に書き換え、PRへのリンクを残します。

`ignore-scripts=true`ではライフサイクルフックが自動実行されないため、未公開のバージョンを公開するときは次のコマンドを使います。lint・テスト・型チェックを明示的に実行し、すべて成功してから公開します。

```sh
npm run release
```

公開直後のパッケージを別の利用先プロジェクトで検証するときは、そのインストールだけ対象パッケージを待機期間から除外します: `npm install --no-save --package-lock=false --min-release-age-exclude=@munierujp/eslint-config-typescript @munierujp/eslint-config-typescript@VERSION`（npm 11.17.0）。対象パッケージが依存するパッケージには引き続き待機期間が適用されます。
