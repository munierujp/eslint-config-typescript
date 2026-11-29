[![npm version](https://badge.fury.io/js/%40munierujp%2Feslint-config-typescript.svg)](https://badge.fury.io/js/%40munierujp%2Feslint-config-typescript)
[![lint](https://github.com/munierujp/eslint-config-typescript/actions/workflows/lint.yml/badge.svg)](https://github.com/munierujp/eslint-config-typescript/actions/workflows/lint.yml)

# @munierujp/eslint-config-typescript

An ESLint flat config for TypeScript and JavaScript, based on [neostandard](https://github.com/neostandard/neostandard). Works with Vue and Nuxt configs.

## Requirements

- Node.js `^22.13.0 || >=24`
- ESLint `^9.38.0 || ^10.0.0`
- TypeScript `>=4.8.4 <6.1.0`

## Installation

```sh
npm i -D @munierujp/eslint-config-typescript eslint typescript
```

```sh
yarn add -D @munierujp/eslint-config-typescript eslint typescript
```

```sh
pnpm add -D @munierujp/eslint-config-typescript eslint typescript
```

The plugins are included as dependencies; you do not need to install them separately.

## Usage

Create an `eslint.config.mjs` using the [flat config format](https://eslint.org/docs/latest/use/configure/configuration-files):

```javascript
import createConfig from '@munierujp/eslint-config-typescript'

export default createConfig()
```

Run `npx eslint .`. The config supports `.js`, `.mjs`, `.cjs`, `.jsx`, `.ts`, `.mts`, `.cts`, and `.tsx` by default. CommonJS syntax is supported in `.cjs` and `.cts` files.

The function returns a flat config array combining neostandard, TypeScript recommended rules, ESLint comment checks, SonarJS, Unicorn, import formatting, and documentation checks. No `tsconfig.json` or `parserOptions.project` is required.

JavaScript uses JSDoc's `flat/recommended` preset, while TypeScript uses `flat/recommended-tsdoc` together with `tsdoc/syntax`. The TSDoc preset avoids requiring JSDoc-style type annotations on `@throws`, `@yields`, and `@next`. Documentation diagnostics are warnings.

The config preserves this package's import ordering and multiline import formatting, along with its pragmatic Unicorn and SonarJS exceptions (for example, allowing `forEach` and repeated strings).

### Options

| Option | Default | Description |
| --- | --- | --- |
| `filesTs` | `[]` | Additional file patterns for TypeScript, TSDoc, and the shared rules, such as `['**/*.vue']`. Adds to the built-in patterns. |
| `noJsx` | `false` | Skip JSX-specific configs and the default `.jsx` / `.tsx` file patterns. |

For component formats such as `.vue`, combine the result with the framework's parser config **after** this config. `filesTs` extends the rule targets; it does not install a framework parser or Vue template rules. Use `noJsx: true` for Vue SFC projects that do not use JSX.

### Nuxt

In a project with [@nuxt/eslint](https://nuxt.com/modules/eslint), prepend this config so that Nuxt's Vue parser, auto-import globals, and framework-specific exceptions take precedence:

```javascript
import createConfig from '@munierujp/eslint-config-typescript'
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt().prepend(
  ...createConfig({
    filesTs: ['**/*.vue'],
    noJsx: true
  })
)
```

Keep Nuxt's default `config.standalone: true`, which supplies its TypeScript and Vue parser setup. Nuxt's `config.stylistic` and `config.tooling` are disabled by default and can stay disabled because this package supplies formatting and tooling rules. Replace the neostandard, ESLint Comments, SonarJS, JSDoc, and TSDoc configs previously added manually with this function call. Keep project-specific Vue, i18n, and other configs as needed; `prepend()` can take them alongside this config.

### Vue with TypeScript

For Vue projects without Nuxt, install the framework parser and configs:

```sh
npm i -D eslint-plugin-vue vue-eslint-parser typescript-eslint
```

Then combine them in `eslint.config.mjs`:

```javascript
import createConfig from '@munierujp/eslint-config-typescript'
import vue from 'eslint-plugin-vue'
import tseslint from 'typescript-eslint'

export default [
  ...createConfig({ filesTs: ['**/*.vue'], noJsx: true }),
  ...vue.configs['flat/recommended'],
  {
    files: ['**/*.vue'],
    languageOptions: {
      parserOptions: { parser: tseslint.parser }
    }
  }
]
```

This keeps `vue-eslint-parser` as the outer parser and uses the TypeScript parser for the SFC's script. See the [Vue plugin guide](https://eslint.vuejs.org/user-guide/#how-to-use-a-custom-parser).

### Customization

Append overrides after the generated config:

```javascript
import createConfig from '@munierujp/eslint-config-typescript'

export default [
  { ignores: ['dist/**', 'coverage/**'] },
  ...createConfig(),
  {
    files: ['**/*.{ts,mts,cts,tsx}'],
    rules: {
      'unicorn/no-null': 'off'
    }
  }
]
```

### CommonJS configuration

On the supported Node.js versions, `eslint.config.cjs` can load the config factory using `require()`:

```javascript
const { default: createConfig } = require('@munierujp/eslint-config-typescript')

module.exports = createConfig()
```

### Migrating from v47

This is a breaking configuration change intended for the next major release:

- Replace `.eslintrc.*` and its `extends` entry with `eslint.config.mjs` as shown above. Import and call the config factory to obtain the flat config array.
- Upgrade ESLint to v9 or v10 and check the Node.js and TypeScript requirements above.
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

Unicorn uses the latest major compatible with ESLint 9 and 10. import-newlines is pinned to v1.4.0, whose peer range permits both ESLint versions, and wrapped with [@eslint/compat](https://github.com/eslint/rewrite/tree/main/packages/compat) to support ESLint 10's rule API. Later v1 releases restrict the peer range to ESLint 9 and earlier, while v2 requires ESLint 10.

## Related Packages

- [@munierujp/eslint-config](https://www.npmjs.com/package/@munierujp/eslint-config)
