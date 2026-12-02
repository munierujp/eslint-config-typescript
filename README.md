**English** | [日本語](README.ja.md)

[![npm version](https://badge.fury.io/js/%40munierujp%2Feslint-config-typescript.svg)](https://badge.fury.io/js/%40munierujp%2Feslint-config-typescript)
[![lint](https://github.com/munierujp/eslint-config-typescript/actions/workflows/lint.yml/badge.svg)](https://github.com/munierujp/eslint-config-typescript/actions/workflows/lint.yml)

# @munierujp/eslint-config-typescript

An ESLint flat config for TypeScript and JavaScript based on [neostandard](https://github.com/neostandard/neostandard).

## ✅ Requirements

- Node.js `^22.22.2 || >=24.15.0`
- ESLint `^10.4.0`
- TypeScript `>=4.8.4 <6.1.0` ([supported range](https://typescript-eslint.io/users/dependency-versions/#typescript))

## ⬇️ Installation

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

## 📖 Usage

### ES modules

In `eslint.config.js` (with `"type": "module"`) or `eslint.config.mjs`:

```javascript
import { munieru } from '@munierujp/eslint-config-typescript'

export default munieru()
```

### CommonJS

In `eslint.config.js` (with `"type": "commonjs"` or no `type`) or `eslint.config.cjs`:

```javascript
const { munieru } = require('@munierujp/eslint-config-typescript')

module.exports = munieru()
```

Other [configuration file formats](https://eslint.org/docs/latest/use/configure/configuration-files) are also supported, including TypeScript with ESLint's additional setup.

## ⚙️ Options and customization

Run `npx eslint .`. Supports `.js`, `.mjs`, `.cjs`, `.ts`, `.mts`, and `.cts` by default; set `jsx: true` to also lint `.jsx` and `.tsx` without type information or a `tsconfig.json`. JSDoc checks apply to JavaScript; TSDoc-compatible checks apply to TypeScript. Documentation issues are warnings.

`filesJs` maps to neostandard's [`files` option](https://github.com/neostandard/neostandard#configuration-options); `filesTs` maps to its `filesTs` option. JSX is disabled by default; enable it with `munieru({ jsx: true })`.

| Option | Default | Description |
| --- | --- | --- |
| `filesJs` | `[]` | Additional files for JavaScript and JSDoc rules, e.g. `['**/*.vue']`. |
| `filesTs` | `[]` | Additional files for TypeScript and TSDoc rules, e.g. `['**/*.vue']`. |
| `jsx` | `false` | Enable JSX rules and add `.jsx` / `.tsx` targets. |

Append your own flat configs after `...munieru()` to override rules or add ignore patterns.

```javascript
import { munieru } from '@munierujp/eslint-config-typescript'

export default [
  { ignores: ['dist/**'] },
  ...munieru(),
  { files: ['**/*.ts'], rules: { 'no-console': 'warn' } }
]
```

### Vue / Nuxt

For component formats, place the framework parser config after this config. Use `filesJs` for JavaScript components or `filesTs` for TypeScript components; the framework provides parsing and template checks. See the [Vue parser setup](https://eslint.vuejs.org/user-guide/#how-to-use-a-custom-parser).

For a JavaScript Vue project with `eslint-plugin-vue` installed:

```javascript
import { munieru } from '@munierujp/eslint-config-typescript'
import vue from 'eslint-plugin-vue'

export default [
  ...munieru({ filesJs: ['**/*.vue'] }),
  ...vue.configs['flat/recommended']
]
```

For JavaScript components with [@nuxt/eslint](https://nuxt.com/modules/eslint), prepend this config. Keep the default `eslint.config.standalone: true` in `nuxt.config.*`: it enables Nuxt’s basic JavaScript, TypeScript, and Vue setup, including the Vue parser required by this example.

```javascript
import { munieru } from '@munierujp/eslint-config-typescript'
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt().prepend(
  ...munieru({ filesJs: ['**/*.vue'] })
)
```

For TypeScript components, replace `filesJs` with `filesTs`: `munieru({ filesTs: ['**/*.vue'] })`. For mixed projects, use separate patterns for each option (e.g. `filesJs: ['components/js/**/*.vue']` and `filesTs: ['components/ts/**/*.vue']`); patterns select files, not the `<script lang>` attribute.

See the [JavaScript Vue example](example/vue/js/example.vue) and [TypeScript Vue example](example/vue/ts/example.vue). Run `npm run lint` in this repository to check both using [eslint.config.js](eslint.config.js).

## 🧩 Included configs and plugins

| Package | Purpose |
| --- | --- |
| [neostandard](https://github.com/neostandard/neostandard) | Base JavaScript / TypeScript rules and code style. |
| [@eslint-community/eslint-plugin-eslint-comments](https://github.com/eslint-community/eslint-plugin-eslint-comments) | Checks for ESLint directive comments. |
| [eslint-plugin-jsdoc](https://github.com/gajus/eslint-plugin-jsdoc) | JSDoc checks for JavaScript and TSDoc-compatible checks for TypeScript. |
| [eslint-plugin-tsdoc](https://github.com/microsoft/tsdoc/tree/main/eslint-plugin) | TSDoc syntax checks for TypeScript. |
| [eslint-plugin-sonarjs](https://github.com/SonarSource/SonarJS) | Checks for potential bugs and code complexity. |
| [eslint-plugin-unicorn](https://github.com/sindresorhus/eslint-plugin-unicorn) | Additional best-practice checks. |

See [`package.json`](package.json) for the current dependency version ranges and [`package-lock.json`](package-lock.json) for the exact versions used in repository checks.

neostandard also includes [typescript-eslint](https://github.com/typescript-eslint/typescript-eslint), [@stylistic/eslint-plugin](https://github.com/eslint-stylistic/eslint-stylistic), [eslint-plugin-n](https://github.com/eslint-community/eslint-plugin-n), and [eslint-plugin-promise](https://github.com/eslint-community/eslint-plugin-promise).

## 🚚 Migrating from v50

- eslint-plugin-unicorn has been upgraded from v74 to v75. Run lint after updating, as the updated recommended rules may report new issues in existing code.

## 🚚 Migrating from v49

- eslint-plugin-jsdoc has been upgraded to v65 and eslint-plugin-unicorn to v74. Review lint results after updating, as the included recommended rules may report new issues in existing code.

## 🚚 Migrating from v48

- Update Node.js to `^22.22.2 || >=24.15.0`.
- Replace the default import with the named export: `import { munieru } from '@munierujp/eslint-config-typescript'`.
- In CommonJS, use `const { munieru } = require('@munierujp/eslint-config-typescript')`.
- Review lint results after updating: upgrades to eslint-plugin-jsdoc and eslint-plugin-unicorn change the included recommended rules.

## 🚚 Migrating from v47

- Replace `.eslintrc.*` with `eslint.config.*` and call `munieru()` as shown above.
- Remove `@eslint-recommended/eslint-config-typescript` and plugins installed solely for the old config.
- Type-aware linting and custom import ordering / multiline import rules are no longer included. Remove their overrides if no longer needed.
- Move `.eslintignore` patterns to a standalone `{ ignores: [...] }` config object.

## 🧑‍💻 Development

See [CONTRIBUTING.md](CONTRIBUTING.md) for environment setup, checks, and release steps.

## 🔗 Related Packages

- [@munierujp/eslint-config](https://www.npmjs.com/package/@munierujp/eslint-config)
