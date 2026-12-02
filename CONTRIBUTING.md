**English** | [日本語](CONTRIBUTING.ja.md)

# Contributing Guide

## 🧑‍💻 Development environment

For development, use [nvm](https://github.com/nvm-sh/nvm) with `.nvmrc` and [Corepack](https://github.com/nodejs/corepack) with the [npm](https://docs.npmjs.com/) version pinned in `package.json`. Set up Corepack after selecting [Node.js](https://nodejs.org/en):

```sh
nvm install
nvm use
npm install --global corepack --ignore-scripts
corepack enable npm
corepack install
npm ci
```

Corepack selects the npm version pinned in `packageManager`. The `devEngines` field rejects a different npm version. The Node.js workflows in CI use the same npm setup. These toolchain settings apply to development of this repository.

The repository's `.npmrc` disables lifecycle scripts, saves new dependencies with exact versions, and sets a seven-day minimum release age for dependency resolution.

## ✅ Checks

```sh
npm run lint
npm test
npm run typecheck
```

`npm run lint` runs [ESLint](https://eslint.org/), [Secretlint](https://github.com/secretlint/secretlint), and [lockfile-lint](https://github.com/lirantal/lockfile-lint). The `eslint` workflow runs ESLint and tests on Node.js 22, 24, and 26. The `typecheck` workflow checks types on the same versions. The `secretlint` and `lockfile-lint` workflows each use the Node.js version in `.nvmrc`. The `npm run release` command runs lint, tests, and type checking before publishing.

### Configuration file checks

`npm run lint:eslint` uses the [eslint-plugin-jsonc recommended rules](https://ota-meshi.github.io/eslint-plugin-jsonc/user-guide/) for JSON and JSONC. Comments are allowed in `*.jsonc`, `tsconfig.json`, and `.github/renovate.json`. Other `*.json` files, including `package.json`, must use strict JSON. The generated `package-lock.json` is checked by lockfile-lint.

The root `package.json` also uses the [eslint-plugin-package-json recommended rules](https://eslint-plugin-package-json.dev/getting-started/#recommended-config) for required metadata, dependency declarations, and ordering within collections such as `scripts`.

The [eslint-plugin-yml recommended rules](https://ota-meshi.github.io/eslint-plugin-yml/user-guide/) check `*.yml` and `*.yaml`, including files in hidden directories such as `.github/workflows/`. The actionlint workflow checks GitHub Actions-specific syntax.

### Secret scanning

```sh
npm run lint:eslint
npm run lint:secrets
```

Secretlint 14 uses the built-in official recommended preset configured in `.secretlintrc.json`; no separate preset package is needed. Secretlint is a development dependency and is not part of the published ESLint configuration.

The quoted `**/*` pattern includes hidden files and directories such as `.github`. `--no-gitignore` also scans [Git](https://git-scm.com/)-ignored files, including local `.env` files. Secretlint excludes `node_modules`, Git internal data, and its own configuration and ignore files by default. No additional exclusions are configured; generated files are also scanned when present. This scans the current working tree, not Git history.

For false positives, first confirm that the value is a harmless dummy. Limit any suppression to the specific rule and line using Secretlint disable comments, and record the reason beside it. Create `.secretlintignore` only when file exclusions become necessary, with a comment explaining why; do not disable a rule globally. There are currently no false-positive exceptions. Never use real credentials for detection tests.

### Lockfile checks

```sh
npm run lint:lockfile
```

lockfile-lint checks that resolved dependency URLs in `package-lock.json` use HTTPS and the official npm registry (`registry.npmjs.org`). It rejects empty hostnames and checks that each registry URL matches its package name. Strict integrity validation requires a complete Base64-encoded SHA-512 digest for registry dependencies. npm verifies the downloaded package contents against the recorded digest during `npm ci`.

### GitHub Actions workflow checks

The [actionlint](https://github.com/rhysd/actionlint) workflow checks `.github/workflows/*.yml` for [GitHub Actions](https://docs.github.com/en/actions) syntax, expressions, and job and step configuration. General-purpose YAML linting is separate. CI runs actionlint once per pull request, push to `main`, or manual dispatch, independently of the Node.js matrix.

To run the check manually, open the repository's **Actions** tab, select **actionlint**, and choose **Run workflow**.

## Documentation and contributions

Keep installation, configuration, and upgrade instructions available in English in the README or release notes.

Issues and pull requests can use any language for their titles and descriptions. Summarize any workarounds or other information users need in the English README or release notes.

Write commit messages in English, including the final message when squash merging.

## 🚀 Releasing

Use the version tag (for example, `v55.0.0`) as the GitHub release title and write the release notes in English. If you start from automatically generated notes, rewrite any non-English pull request titles as English summaries and keep the pull request links.

To publish an unpublished version, use the following command. It explicitly runs lint, tests, and type checking before publication, since `ignore-scripts=true` disables automatic lifecycle hooks:

```sh
npm run release
```

To verify a just-published package in a separate consumer project, exempt it for that installation only: `npm install --no-save --package-lock=false --min-release-age-exclude=@munierujp/eslint-config-typescript @munierujp/eslint-config-typescript@VERSION` (npm 11.17.0). Dependencies of that package still follow the age policy.
