**English** | [日本語](CONTRIBUTING.ja.md)

# Contributing

## 🧑‍💻 Development environment

For development, use nvm with `.nvmrc` and Corepack with the npm version pinned in `package.json`. Set up Corepack after selecting Node.js:

```sh
nvm install
nvm use
npm install --global corepack@0.36.0 --ignore-scripts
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

## 🚀 Releasing

To publish an unpublished version, use the following command. It explicitly runs lint, tests, and type checking before publication, since `ignore-scripts=true` disables automatic lifecycle hooks:

```sh
npm run release
```

To verify a just-published package in a separate consumer project, exempt it for that installation only: `npm install --no-save --package-lock=false --min-release-age-exclude=@munierujp/eslint-config-typescript @munierujp/eslint-config-typescript@VERSION` (npm 11.17.0). Dependencies of that package still follow the age policy.
