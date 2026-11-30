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

## 🧩 Configuration structure and extension policy

Inspired by [@antfu/eslint-config](https://github.com/antfu/eslint-config/tree/main/src), the public API is separated from configuration implementation.

| File | Responsibility |
| --- | --- |
| `index.js` | Re-export the public functions from the package root. |
| `factory.js` | Entry point for `munieru()`, currently delegating to the JS/TS config builder. |
| `configs/javascript.js` | Compose neostandard and additional plugins for JS/TS, JSDoc/TSDoc, and CommonJS. |
| `globs.js` | Default file patterns. |
| `index.d.ts` | Public API declarations. |

Functions and constants in `configs/` and `globs.js` are internal. Splitting an implementation does not make it public; expose supported functions as named exports from the package root. Preserve the existing `Options` type, synchronous `munieru(): Linter.Config[]`, and ESM/CommonJS support. `filesJs` and `filesTs` add to the defaults rather than replacing them. Each call must create fresh configs without mutating options or shared patterns.

Presets for additional formats should be independent functions that consumers call explicitly, without expanding the defaults of `munieru()`. The JSON/JSONC/JSON5 `json()` preset will be implemented in [#368](https://github.com/munierujp/eslint-config-typescript/issues/368) and exported from the same root as `munieru`. It is not available yet.

Plugins needed by small bundled presets belong in regular `dependencies`, using static imports by default. Shared foundations such as ESLint and TypeScript belong in `peerDependencies`. Not calling a preset skips applying its configuration; it does not skip installing its dependencies or loading its modules. If a feature requires consumers to install an optional plugin, design optional peer dependencies together with loading that allows root imports to work without that plugin. Evaluate compatibility before adding dynamic imports, asynchronous APIs, or subpaths.

When adding internal files, check the `files` list in `package.json` and the inputs in `tsconfig.json`. Inspect distribution contents with `npm pack --dry-run`; after changing the module structure, also verify ESM/CommonJS imports and type resolution from an actual tarball. Keep rule and default changes separate from structural refactoring.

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
