[![npm version](https://badge.fury.io/js/%40munierujp%2Feslint-config-typescript.svg)](https://badge.fury.io/js/%40munierujp%2Feslint-config-typescript)
[![lint](https://github.com/munierujp/eslint-config-typescript/actions/workflows/lint.yml/badge.svg)](https://github.com/munierujp/eslint-config-typescript/actions/workflows/lint.yml)

# 🧹 @munierujp/eslint-config-typescript

An ESLint flat config for TypeScript and JavaScript based on [neostandard](https://github.com/neostandard/neostandard), with ESLint Comments, JSDoc/TSDoc, SonarJS, and Unicorn v53.

## 📋 Requirements

- Node.js `^22.13.0 || >=24`
- ESLint `^10.0.0`
- TypeScript `>=4.8.4 <6.1.0` ([supported range](https://typescript-eslint.io/users/dependency-versions/#typescript))

## 📦 Installation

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

Use your existing ESLint and TypeScript installations if they meet the requirements above. Install them separately if missing. Plugins are included.

## 🚀 Usage

In `eslint.config.mjs`:

```javascript
import createConfig from '@munierujp/eslint-config-typescript'

export default createConfig()
```

Run `npx eslint .`. Supports `.js`, `.mjs`, `.cjs`, `.jsx`, `.ts`, `.mts`, `.cts`, and `.tsx` without type information or a `tsconfig.json`. JSDoc checks apply to JavaScript; TSDoc-compatible checks apply to TypeScript. Documentation issues are warnings.

| Option | Default | Description |
| --- | --- | --- |
| `filesTs` | `[]` | Additional files for TypeScript and TSDoc rules, e.g. `['**/*.vue']`. |
| `noJsx` | `false` | Skip JSX rules and the default `.jsx` / `.tsx` targets. |

Append your own flat configs after `...createConfig()` to override rules or add ignore patterns.

### 🧩 Vue / Nuxt

For component formats, place the framework parser config after this config. `filesTs` adds rule targets; the framework provides parsing and template checks. See the [Vue parser setup](https://eslint.vuejs.org/user-guide/#how-to-use-a-custom-parser).

With [@nuxt/eslint](https://nuxt.com/modules/eslint), keep its default `config.standalone: true` and prepend this config:

```javascript
import createConfig from '@munierujp/eslint-config-typescript'
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt().prepend(
  ...createConfig({ filesTs: ['**/*.vue'], noJsx: true })
)
```

### 📄 CommonJS

In `eslint.config.cjs`:

```javascript
const { default: createConfig } = require('@munierujp/eslint-config-typescript')

module.exports = createConfig()
```

## 🔄 Migrating from v47

- Replace `.eslintrc.*` with `eslint.config.*` and call `createConfig()` as shown above.
- Remove `@eslint-recommended/eslint-config-typescript` and plugins installed solely for the old config.
- Type-aware linting and custom import ordering / multiline import rules are no longer included. Remove their overrides if no longer needed.
- Move `.eslintignore` patterns to a standalone `{ ignores: [...] }` config object.

## 🔗 Related Packages

- [@munierujp/eslint-config](https://www.npmjs.com/package/@munierujp/eslint-config)
