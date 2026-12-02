**English** | [日本語](CONTRIBUTING.ja.md)

# Contributing Guide

## 🧑‍💻 Development environment

For development, use nvm with `.nvmrc` and Corepack with the npm version pinned in `package.json`. Set up Corepack after selecting Node.js:

```sh
nvm install
nvm use
npm install --global corepack --ignore-scripts
corepack enable npm
corepack install
npm ci
```

Corepack selects npm 11.17.0 from `packageManager`; `devEngines` rejects a different npm version. CI uses the same setup on Node.js 22, 24, and 26. These toolchain settings apply to development of this repository, not projects that install this package.

The repository's `.npmrc` disables lifecycle scripts, saves new dependencies with exact versions, and sets a seven-day minimum release age for dependency resolution.

## ✅ Checks

```sh
npm run lint
npm test
npm run typecheck
```

### Secret scanning

`npm run lint` runs ESLint and `npm run lint:secrets`. CI runs the same checks on Node.js 22, 24, and 26, and `npm run release` runs them before publishing.

```sh
npm run lint:eslint
npm run lint:secrets
```

Secretlint 14 uses the built-in official recommended preset configured in `.secretlintrc.json`; no separate preset package is needed. Secretlint is a development dependency and is not part of the published ESLint configuration.

The quoted `**/*` pattern includes hidden files and directories such as `.github`. `--no-gitignore` also scans Git-ignored files, including local `.env` files. Secretlint excludes `node_modules`, Git internal data, and its own configuration and ignore files by default. No additional exclusions are configured; generated files are also scanned when present. This scans the current working tree, not Git history.

For false positives, first confirm that the value is a harmless dummy. Limit any suppression to the specific rule and line using Secretlint disable comments, and record the reason beside it. Create `.secretlintignore` only when file exclusions become necessary, with a comment explaining why; do not disable a rule globally. There are currently no false-positive exceptions. Never use real credentials for detection tests.

### GitHub Actions workflow checks

The actionlint workflow checks `.github/workflows/*.yml` for GitHub Actions syntax, expressions, and job and step configuration. General-purpose YAML linting is separate. CI runs actionlint once per pull request, push to `main`, or manual dispatch, independently of the Node.js matrix.

To run the same pinned image locally, run this command from the repository root:

```sh
docker run --rm -v "${PWD}:/repo:ro" -w /repo \
  rhysd/actionlint:1.7.12@sha256:b1934ee5f1c509618f2508e6eb47ee0d3520686341fec936f3b79331f9315667
```

## 🚀 Releasing

To publish an unpublished version, use the following command. It explicitly runs lint, tests, and type checking before publication, since `ignore-scripts=true` disables automatic lifecycle hooks:

```sh
npm run release
```

To verify a just-published package in a separate consumer project, exempt it for that installation only: `npm install --no-save --package-lock=false --min-release-age-exclude=@munierujp/eslint-config-typescript @munierujp/eslint-config-typescript@VERSION` (npm 11.17.0). Dependencies of that package still follow the age policy.
