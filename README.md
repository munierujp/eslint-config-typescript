[![npm version](https://badge.fury.io/js/%40munierujp%2Feslint-config-typescript.svg)](https://badge.fury.io/js/%40munierujp%2Feslint-config-typescript)
[![lint](https://github.com/munierujp/eslint-config-typescript/actions/workflows/lint.yml/badge.svg)](https://github.com/munierujp/eslint-config-typescript/actions/workflows/lint.yml)

# @munierujp/eslint-config-typescript

An ESLint flat config for TypeScript and JavaScript, based on [neostandard](https://github.com/neostandard/neostandard).

## Requirements

- Node.js `^20.19.0 || ^22.13.0 || >=24`
- ESLint `^9.38.0`
- TypeScript `>=4.8.4 <6.1.0`

## Installation

```sh
npm i -D @munierujp/eslint-config-typescript eslint@^9.38.0 typescript
```

```sh
yarn add -D @munierujp/eslint-config-typescript eslint@^9.38.0 typescript
```

```sh
pnpm add -D @munierujp/eslint-config-typescript eslint@^9.38.0 typescript
```

The plugins are included as dependencies; you do not need to install them separately.

## Usage

Create an `eslint.config.mjs` using the [flat config format](https://eslint.org/docs/latest/use/configure/configuration-files):

```javascript
import config from '@munierujp/eslint-config-typescript'

export default [
  ...config
]
```

Run `npx eslint .`. The config supports `.js`, `.mjs`, `.cjs`, `.jsx`, `.ts`, `.mts`, `.cts`, and `.tsx`. CommonJS syntax is supported in `.cjs` and `.cts` files.

The config combines neostandard, TypeScript recommended rules, ESLint comment checks, SonarJS, Unicorn, import formatting, and documentation checks. TypeScript syntax is checked without requesting type information, so no `tsconfig.json` or `parserOptions.project` is required.

JavaScript uses JSDoc's `flat/recommended` preset, while TypeScript uses `flat/recommended-tsdoc` together with `tsdoc/syntax`. The TSDoc preset avoids requiring JSDoc-style type annotations on `@throws`, `@yields`, and `@next`. Documentation diagnostics are warnings. TSDoc syntax is checked only in TypeScript files.

The config preserves this package's import ordering and multiline import formatting, along with its pragmatic Unicorn and SonarJS exceptions (for example, allowing `forEach` and repeated strings).

### Customization

Append overrides after the config:

```javascript
import config from '@munierujp/eslint-config-typescript'

export default [
  { ignores: ['dist/**', 'coverage/**'] },
  ...config,
  {
    files: ['**/*.{ts,mts,cts,tsx}'],
    rules: {
      'unicorn/no-null': 'off'
    }
  }
]
```

### CommonJS configuration

On the supported Node.js versions, `eslint.config.cjs` can load the ESM config using `require()`:

```javascript
const { default: config } = require('@munierujp/eslint-config-typescript')

module.exports = [...config]
```

### Migrating from v47

This is a breaking configuration change intended for the next major release:

- Replace `.eslintrc.*` and its `extends` entry with `eslint.config.mjs` as shown above. The exported value is now an array of flat configs.
- Upgrade ESLint to v9 and check the Node.js and TypeScript requirements above.
- Remove `@eslint-recommended/eslint-config-typescript` and any plugin dependencies you installed solely for this package. They are no longer peer dependencies.
- Remove `parserOptions.project` if it was configured solely for this package; the config does not require type information.
- Rename custom `import/order` overrides to `import-x/order`.
- Review diagnostics: the underlying rulesets have changed. Move ignore patterns to a standalone `ignores` config object; `.eslintignore` is not used by flat config.

## Included packages

- [neostandard](https://github.com/neostandard/neostandard)
- [@eslint-community/eslint-plugin-eslint-comments](https://eslint-community.github.io/eslint-plugin-eslint-comments/)
- [eslint-plugin-jsdoc](https://github.com/gajus/eslint-plugin-jsdoc)
- [eslint-plugin-tsdoc](https://tsdoc.org/pages/packages/eslint-plugin-tsdoc/)
- [eslint-plugin-sonarjs](https://github.com/SonarSource/SonarJS)
- [eslint-plugin-unicorn](https://github.com/sindresorhus/eslint-plugin-unicorn)
- [eslint-plugin-import-x](https://github.com/un-ts/eslint-plugin-import-x)
- [eslint-plugin-import-newlines](https://github.com/SeinopSys/eslint-plugin-import-newlines)

neostandard, JSDoc, Unicorn, and import-newlines use versions compatible with ESLint 9 and Node.js 20.19. Newer major versions may require ESLint 10 or a newer Node.js version.

## Related Packages

- [@munierujp/eslint-config](https://www.npmjs.com/package/@munierujp/eslint-config)
