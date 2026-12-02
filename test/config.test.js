import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import test from 'node:test'
import { createConfigForNuxt } from '@nuxt/eslint-config/flat'
import { ESLint } from 'eslint'
import vue from 'eslint-plugin-vue'
import { plugins } from 'neostandard'
import { munieru } from '@munierujp/eslint-config-typescript'

test('exposes munieru as a named export for CommonJS consumers', () => {
  const config = createRequire(import.meta.url)('@munierujp/eslint-config-typescript')
  assert.deepEqual(Object.keys(config), ['munieru'])
  assert.equal(config.munieru, munieru)
})

const createLinter = (overrideConfig = munieru()) => new ESLint({
  overrideConfigFile: true,
  overrideConfig
})

/**
 * @param {ESLint} linter - The configured linter.
 * @param {string} source - The source to lint.
 * @param {string} filePath - The file path used to select configs.
 * @returns {Promise<import('eslint').ESLint.LintResult>} The lint result.
 */
const lint = async (linter, source, filePath) => {
  const [result] = await linter.lintText(source, { filePath })
  assert.equal(result.fatalErrorCount, 0, JSON.stringify(result.messages))
  return result
}

/**
 * @param {import('eslint').ESLint.LintResult} result - The lint result.
 * @returns {(string | null)[]} The reported rule IDs.
 */
const ruleIds = result => result.messages.map(message => message.ruleId)

const documentedTypeScript = `/**
 * Converts a value to a number.
 * @param value - The value to convert.
 * @returns The converted value.
 * @throws When the value is empty.
 */
export function toNumber (value: string): number {
  if (value === '') {
    throw new Error('The value is empty')
  }
  return Number(value)
}
`

const vueSource = `<script setup lang="ts">
const message: string = 'Hello'
</script>

<template>
  <p>{{ message }}</p>
</template>
`

for (const extension of ['js', 'mjs', 'cjs', 'jsx', 'ts', 'mts', 'cts', 'tsx']) {
  test(`lints .${extension} without a tsconfig${['jsx', 'tsx'].includes(extension) ? ' with JSX enabled' : ' by default'}`, async () => {
    const linter = createLinter(munieru({ jsx: ['jsx', 'tsx'].includes(extension) }))
    const valid = await lint(linter, "console.log('Hello')\n", `sample-${extension}.${extension}`)
    assert.deepEqual(valid.messages, [])

    const invalid = await lint(linter, 'const unused = 1\n', `sample-${extension}.${extension}`)
    assert.ok(ruleIds(invalid).some(id => id?.endsWith('/no-unused-vars') || id === 'no-unused-vars'))
  })
}

test('parses JSX and TypeScript syntax', async () => {
  const linter = createLinter(munieru({ jsx: true }))
  for (const extension of ['jsx', 'tsx']) {
    const result = await lint(linter, 'const element = <div />\nconsole.log(element)\n', `sample-${extension}.${extension}`)
    assert.deepEqual(result.messages, [])
  }
  for (const extension of ['ts', 'mts', 'cts']) {
    const result = await lint(linter, "const message: string = 'Hello'\nconsole.log(message)\n", `sample-${extension}.${extension}`)
    assert.deepEqual(result.messages, [])
  }
})

test('accepts syntax newer than ES2022', async () => {
  const result = await lint(createLinter(), 'const pattern = /[a&&b]/v\nconsole.log(pattern)\n', 'sample.js')
  assert.deepEqual(result.messages, [])
})

test('validates JSDoc in JavaScript without running TSDoc rules', async () => {
  const result = await lint(createLinter(), '/** @type {string} */\nconst message = 1\nconsole.log(message)\n', 'sample.js')
  assert.deepEqual(result.messages, [])
  const invalid = await lint(createLinter(), '/** @type {UnknownType} */\nconst message = 1\nconsole.log(message)\n', 'sample.js')
  assert.ok(ruleIds(invalid).includes('jsdoc/no-undefined-types'))
  const missingType = await lint(createLinter(), '/** @throws When parsing fails. */\nexport const parse = () => {}\n', 'sample.js')
  assert.ok(ruleIds(missingType).includes('jsdoc/require-throws-type'))
})

test('accepts TSDoc throws descriptions without JSDoc type annotations', async () => {
  const result = await lint(createLinter(), documentedTypeScript, 'sample.ts')
  assert.deepEqual(result.messages, [])
})

test('validates TypeScript documentation with TSDoc', async () => {
  const result = await lint(createLinter(), '/** @notATsdocTag */\nexport const message = 1\n', 'sample.ts')
  assert.ok(ruleIds(result).includes('tsdoc/syntax'))
})

test('checks directive comments and reports unused disables', async () => {
  const linter = createLinter()
  const unlimited = await lint(linter, '/* eslint-disable */\nconsole.log(1)\n', 'sample.js')
  assert.ok(ruleIds(unlimited).includes('@eslint-community/eslint-comments/no-unlimited-disable'))
  const unused = await lint(linter, '// eslint-disable-next-line no-debugger\nconsole.log(1)\n', 'sample.js')
  assert.ok(unused.messages.some(message => message.message.includes('Unused eslint-disable') && message.severity === 1))
})

test('enables Unicorn and SonarJS checks', async () => {
  const linter = createLinter()
  const unicorn = await lint(linter, 'console.log(parseFloat("10"))\n', 'sample.js')
  assert.ok(ruleIds(unicorn).includes('unicorn/prefer-number-properties'))
  const sonar = await lint(linter, 'if (process.argv[2]) { console.log(1) } else { console.log(1) }\n', 'sample.js')
  assert.ok(ruleIds(sonar).includes('sonarjs/no-all-duplicated-branches'))
})

test('allows imports without enforcing ordering or multiline formatting', async () => {
  const linter = createLinter()
  const result = await lint(linter, "import { z, a } from 'z'\nimport b from 'a'\nconsole.log(z, a, b)\n", 'sample.js')
  assert.deepEqual(result.messages, [])
})

test('allows exporting a config factory result in ESLint config files', async () => {
  const linter = createLinter()
  const source = "import { munieru } from '@munierujp/eslint-config-typescript'\nexport default munieru()\n"
  for (const extension of ['js', 'mjs', 'ts', 'mts']) {
    const result = await lint(linter, source, `eslint.config.${extension}`)
    assert.deepEqual(result.messages, [])
  }
  const result = await lint(linter, source, 'sample.js')
  assert.ok(ruleIds(result).includes('unicorn/no-top-level-side-effects'))
})

test('accepts CommonJS exports and requires', async () => {
  for (const extension of ['cjs', 'cts']) {
    const linter = createLinter()
    const result = await lint(linter, "const path = require('node:path')\nmodule.exports = path\n", `sample.${extension}`)
    assert.deepEqual(result.messages, [])
    const resolved = await linter.calculateConfigForFile(`sample.${extension}`)
    assert.equal(resolved.languageOptions.sourceType, 'commonjs')
  }
})

test('enables JSX only when requested without affecting other factory calls', async () => {
  const withJsx = createLinter(munieru({ jsx: true }))
  for (const extension of ['jsx', 'tsx']) {
    const result = await lint(withJsx, 'const element = <div />\nconsole.log(element)\n', `sample.${extension}`)
    assert.deepEqual(result.messages, [])
    assert.equal(await createLinter().calculateConfigForFile(`sample.${extension}`), undefined)
    assert.equal(await createLinter(munieru({ jsx: false })).calculateConfigForFile(`sample.${extension}`), undefined)
  }
})

const frameworkConfigs = {
  Vue: () => [
    ...munieru({ filesTs: ['**/*.vue'] }),
    ...vue.configs['flat/recommended'],
    {
      files: ['**/*.vue'],
      languageOptions: { parserOptions: { parser: plugins['typescript-eslint'].parser } }
    }
  ],
  Nuxt: () => createConfigForNuxt().prepend(
    ...munieru({ filesTs: ['**/*.vue'] })
  )
}

test('Vue: applies JavaScript and JSDoc rules to additional files', async () => {
  const linter = createLinter([
    ...munieru({ filesJs: ['**/*.vue'] }),
    ...vue.configs['flat/recommended']
  ])
  const source = vueSource.replace(' lang="ts"', '').replace(': string', '')
  const valid = await lint(linter, source, 'components/HelloWorld.vue')
  assert.deepEqual(valid.messages, [])
  const invalid = await lint(linter, source.replace("const message = 'Hello'", "/** @type {UnknownType} */\nconst unused = 1\nconsole.log(parseFloat('10'))\n/** @throws When parsing fails. */\nconst message = 'Hello'"), 'components/HelloWorld.vue')
  for (const rule of ['no-unused-vars', 'jsdoc/no-undefined-types', 'jsdoc/require-throws-type', 'unicorn/prefer-number-properties']) {
    assert.ok(ruleIds(invalid).includes(rule), JSON.stringify(invalid.messages))
  }
  const resolved = await linter.calculateConfigForFile('components/HelloWorld.vue')
  assert.equal(resolved.languageOptions.parser.meta.name, 'vue-eslint-parser')
  assert.equal(resolved.rules['tsdoc/syntax'], undefined)
  assert.equal(resolved.rules['@typescript-eslint/no-unused-vars'], undefined)
})

for (const [framework, compose] of Object.entries(frameworkConfigs)) {
  test(`${framework}: keeps the Vue parser and tracks script setup template references`, async () => {
    const linter = createLinter(await compose())
    const result = await lint(linter, vueSource, 'components/HelloWorld.vue')
    assert.deepEqual(result.messages, [])
    const resolved = await linter.calculateConfigForFile('components/HelloWorld.vue')
    assert.equal(resolved.languageOptions.parser.meta.name, 'vue-eslint-parser')
    assert.ok(Object.keys(resolved.rules).every(id => !id.startsWith('react/')))
  })

  test(`${framework}: checks TypeScript and TSDoc in Vue scripts`, async () => {
    const linter = createLinter(await compose())
    const source = vueSource.replace("const message: string = 'Hello'", "const unused = 1\n/** @notATsdocTag */\nconst message: string = 'Hello'")
    const result = await lint(linter, source, 'components/HelloWorld.vue')
    assert.ok(ruleIds(result).includes('@typescript-eslint/no-unused-vars'))
    assert.ok(ruleIds(result).includes('tsdoc/syntax'))
    const documented = await lint(linter, vueSource.replace("const message: string = 'Hello'", () => documentedTypeScript.replace('export function', 'function') + "\nconst message = toNumber('1')"), 'components/HelloWorld.vue')
    assert.deepEqual(documented.messages, [])
  })

  test(`${framework}: checks directives, Unicorn, and SonarJS`, async () => {
    const linter = createLinter(await compose())
    const source = vueSource.replace("const message: string = 'Hello'", "/* eslint-enable no-debugger */\nconsole.log(parseFloat('10'))\nif (process.argv[2]) { console.log(1) } else { console.log(1) }\nconst message = 1")
    const result = await lint(linter, source, 'components/HelloWorld.vue')
    for (const rule of [
      '@eslint-community/eslint-comments/no-unused-enable',
      'unicorn/prefer-number-properties',
      'sonarjs/no-all-duplicated-branches'
    ]) assert.ok(ruleIds(result).includes(rule), JSON.stringify(result.messages))
  })
}

test('Nuxt keeps page naming exceptions and auto-imported globals', async () => {
  const linter = createLinter(await frameworkConfigs.Nuxt())
  const result = await lint(linter, vueSource.replace("const message: string = 'Hello'", "const message = ref('Hello')"), 'pages/index.vue')
  assert.deepEqual(result.messages, [])
})

test('Nuxt: applies JSDoc checks to JavaScript components', async () => {
  const linter = createLinter(await createConfigForNuxt().prepend(
    ...munieru({ filesJs: ['**/*.vue'] })
  ))
  const source = vueSource.replace(' lang="ts"', '').replace(': string', '')
  const valid = await lint(linter, source, 'components/HelloWorld.vue')
  assert.deepEqual(valid.messages, [])
  const invalid = await lint(linter, source.replace('const message', '/** @type {UnknownType} */\nconst message'), 'components/HelloWorld.vue')
  assert.ok(ruleIds(invalid).includes('jsdoc/no-undefined-types'))
  const resolved = await linter.calculateConfigForFile('components/HelloWorld.vue')
  assert.equal(resolved.languageOptions.parser.meta.name, 'vue-eslint-parser')
  assert.equal(resolved.rules['tsdoc/syntax'], undefined)
})
test('keeps forEach and abbreviations allowed with Unicorn v73', async () => {
  const result = await lint(createLinter(), 'const urls = [1, 2]\nurls.forEach(url => console.log(url))\n', 'sample.js')
  assert.deepEqual(result.messages, [])
})

test('checks TODO conditions without compatibility fixes', async () => {
  const result = await lint(createLinter(), '// TODO [>=0.0.0]: Refactor this code.\nconsole.log(1)\n', 'sample.js')
  assert.ok(ruleIds(result).includes('unicorn/expiring-todo-comments'))
})
