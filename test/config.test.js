import assert from 'node:assert/strict'
import {
  mkdtemp,
  realpath,
  rm,
  writeFile
} from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { ESLint } from 'eslint'
import config from '@munierujp/eslint-config-typescript'
import strict from '@munierujp/eslint-config-typescript/strict'

const createLinter = (overrideConfig, options = {}) => new ESLint({
  overrideConfigFile: true,
  overrideConfig,
  ...options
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
    const linter = createLinter(config)
    const valid = await lint(linter, "console.log('Hello')\n", `sample-${extension}.${extension}`)
    assert.deepEqual(valid.messages, [])

    const invalid = await lint(linter, 'const unused = 1\n', `sample-${extension}.${extension}`)
    assert.ok(ruleIds(invalid).some(id => id?.endsWith('/no-unused-vars') || id === 'no-unused-vars'))
  })
}

test('parses JSX and TypeScript syntax', async () => {
  const linter = createLinter(config)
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
  const result = await lint(createLinter(config), '/** @type {string} */\nconst message = 1\nconsole.log(message)\n', 'sample.js')
  assert.deepEqual(result.messages, [])
  const invalid = await lint(createLinter(config), '/** @type {UnknownType} */\nconst message = 1\nconsole.log(message)\n', 'sample.js')
  assert.ok(ruleIds(invalid).includes('jsdoc/no-undefined-types'))
  const missingType = await lint(createLinter(config), '/** @throws When parsing fails. */\nexport const parse = () => {}\n', 'sample.js')
  assert.ok(ruleIds(missingType).includes('jsdoc/require-throws-type'))
})

test('accepts TSDoc throws descriptions without JSDoc type annotations', async () => {
  const result = await lint(createLinter(config), documentedTypeScript, 'sample.ts')
  assert.deepEqual(result.messages, [])
})

test('validates TypeScript documentation with TSDoc', async () => {
  const result = await lint(createLinter(config), '/** @notATsdocTag */\nexport const message = 1\n', 'sample.ts')
  assert.ok(ruleIds(result).includes('tsdoc/syntax'))
})

test('checks directive comments and reports unused disables', async () => {
  const linter = createLinter(config)
  const unlimited = await lint(linter, '/* eslint-disable */\nconsole.log(1)\n', 'sample.js')
  assert.ok(ruleIds(unlimited).includes('@eslint-community/eslint-comments/no-unlimited-disable'))
  const unused = await lint(linter, '// eslint-disable-next-line no-debugger\nconsole.log(1)\n', 'sample.js')
  assert.ok(unused.messages.some(message => message.message.includes('Unused eslint-disable')))
})

test('enables Unicorn and SonarJS checks', async () => {
  const linter = createLinter(config)
  const unicorn = await lint(linter, 'console.log(parseInt("10"))\n', 'sample.js')
  assert.ok(ruleIds(unicorn).includes('unicorn/prefer-number-properties'))
  const sonar = await lint(linter, 'if (process.argv[2]) { console.log(1) } else { console.log(1) }\n', 'sample.js')
  assert.ok(ruleIds(sonar).includes('sonarjs/no-all-duplicated-branches'))
})

test('preserves import ordering and multiline imports', async () => {
  const linter = createLinter(config)
  const result = await lint(linter, "import { z, a } from 'z'\nimport b from 'a'\nconsole.log(z, a, b)\n", 'sample.js')
  assert.ok(ruleIds(result).includes('import-x/order'))
  assert.ok(ruleIds(result).includes('import-newlines/enforce'))
})

test('accepts CommonJS exports and requires', async () => {
  for (const preset of [config, strict]) {
    const result = await lint(createLinter(preset), "const path = require('node:path')\nmodule.exports = path\n", 'sample.cjs')
    assert.deepEqual(result.messages, [])
  }
})

test('strict requires explanations for rule disables', async () => {
  const source = '// eslint-disable-next-line no-debugger\ndebugger\n'
  const normal = await lint(createLinter(config), source, 'sample.js')
  assert.deepEqual(normal.messages, [])
  const result = await lint(createLinter(strict), source, 'sample.js')
  assert.ok(ruleIds(result).includes('@eslint-community/eslint-comments/require-description'))
})

test('strict promotes JSDoc warnings to errors', async () => {
  const source = '/** @param {string} missing - A value. */\nexport const identity = value => value\n'
  const normal = await lint(createLinter(config), source, 'sample.js')
  const result = await lint(createLinter(strict), source, 'sample.js')
  assert.ok(normal.messages.some(message => message.ruleId === 'jsdoc/check-param-names' && message.severity === 1))
  assert.ok(result.messages.some(message => message.ruleId === 'jsdoc/check-param-names' && message.severity === 2))
})

test('keeps CommonJS parsing in strict TypeScript files', async () => {
  const resolved = await createLinter(strict).calculateConfigForFile('sample.cts')
  assert.equal(resolved.languageOptions.sourceType, 'commonjs')
})

test('strict checks types only in TypeScript files in the consumer project', async t => {
  const directory = await realpath(await mkdtemp(path.join(tmpdir(), 'eslint-config-typescript-')))
  t.after(() => rm(directory, { recursive: true, force: true }))
  await writeFile(path.join(directory, 'tsconfig.json'), JSON.stringify({
    compilerOptions: { strict: true, target: 'ES2022', module: 'NodeNext', jsx: 'preserve' },
    include: ['**/*']
  }))
  const source = 'Promise.resolve(42)\n'
  const extensions = ['ts', 'mts', 'cts', 'tsx']
  for (const extension of extensions) {
    await writeFile(path.join(directory, `sample-${extension}.${extension}`), source)
  }
  const normal = createLinter(config, { cwd: directory })
  const linter = createLinter([
    ...strict,
    {
      files: ['**/*.{ts,mts,cts,tsx}'],
      languageOptions: { parserOptions: { tsconfigRootDir: directory } }
    }
  ], { cwd: directory })
  for (const extension of extensions) {
    const filePath = path.join(directory, `sample-${extension}.${extension}`)
    const result = await lint(linter, source, filePath)
    assert.ok(ruleIds(result).includes('@typescript-eslint/no-floating-promises'), JSON.stringify(result.messages))
    const baseline = await lint(normal, source, filePath)
    assert.deepEqual(baseline.messages, [])
  }
  const documented = await lint(linter, documentedTypeScript, path.join(directory, 'sample-ts.ts'))
  assert.deepEqual(documented.messages, [])
  const javascript = await lint(linter, "console.log('No tsconfig entry needed')\n", path.join(directory, 'other.js'))
  assert.deepEqual(javascript.messages, [])
})
