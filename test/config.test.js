import assert from 'node:assert/strict'
import test from 'node:test'
import { ESLint } from 'eslint'
import config from '@munierujp/eslint-config-typescript'

const createLinter = () => new ESLint({
  overrideConfigFile: true,
  overrideConfig: config
})

const lint = async (linter, source, filePath) => {
  const [result] = await linter.lintText(source, { filePath })
  assert.equal(result.fatalErrorCount, 0, JSON.stringify(result.messages))
  return result
}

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

for (const extension of ['js', 'mjs', 'cjs', 'jsx', 'ts', 'mts', 'cts', 'tsx']) {
  test(`default lints .${extension} without a tsconfig`, async () => {
    const linter = createLinter()
    const valid = await lint(linter, "console.log('Hello')\n", `sample-${extension}.${extension}`)
    assert.deepEqual(valid.messages, [])

    const invalid = await lint(linter, 'const unused = 1\n', `sample-${extension}.${extension}`)
    assert.ok(ruleIds(invalid).some(id => id?.endsWith('/no-unused-vars') || id === 'no-unused-vars'))
  })
}

test('parses JSX and TypeScript syntax', async () => {
  const linter = createLinter()
  for (const extension of ['jsx', 'tsx']) {
    const result = await lint(linter, 'const element = <div />\nconsole.log(element)\n', `sample-${extension}.${extension}`)
    assert.deepEqual(result.messages, [])
  }
  for (const extension of ['ts', 'mts', 'cts']) {
    const result = await lint(linter, "const message: string = 'Hello'\nconsole.log(message)\n", `sample-${extension}.${extension}`)
    assert.deepEqual(result.messages, [])
  }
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
  assert.ok(unused.messages.some(message => message.message.includes('Unused eslint-disable')))
})

test('enables Unicorn and SonarJS checks', async () => {
  const linter = createLinter()
  const unicorn = await lint(linter, 'console.log(parseInt("10"))\n', 'sample.js')
  assert.ok(ruleIds(unicorn).includes('unicorn/prefer-number-properties'))
  const sonar = await lint(linter, 'if (process.argv[2]) { console.log(1) } else { console.log(1) }\n', 'sample.js')
  assert.ok(ruleIds(sonar).includes('sonarjs/no-all-duplicated-branches'))
})

test('preserves import ordering and multiline imports', async () => {
  const linter = createLinter()
  const result = await lint(linter, "import { z, a } from 'z'\nimport b from 'a'\nconsole.log(z, a, b)\n", 'sample.js')
  assert.ok(ruleIds(result).includes('import-x/order'))
  assert.ok(ruleIds(result).includes('import-newlines/enforce'))
})

test('accepts CommonJS exports and requires', async () => {
  const result = await lint(createLinter(), "const path = require('node:path')\nmodule.exports = path\n", 'sample.cjs')
  assert.deepEqual(result.messages, [])
})
