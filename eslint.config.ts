import { defineConfig } from 'eslint/config'
import jsonc from 'eslint-plugin-jsonc'
import packageJson from 'eslint-plugin-package-json'
import vue from 'eslint-plugin-vue'
import yml from 'eslint-plugin-yml'
import { plugins } from 'neostandard'
import { munieru } from './index.js'

const jsoncConfigFiles = ['tsconfig.json', '.github/renovate.json']

export default defineConfig([
  { ignores: ['coverage/**'] },
  {
    files: ['**/*.{js,mjs,cjs,ts,mts,cts,vue}'],
    extends: [
      ...munieru({
        filesJs: ['example/vue/js/**/*.vue'],
        filesTs: ['example/vue/ts/**/*.vue']
      }),
      ...vue.configs['flat/recommended']
    ]
  },
  {
    files: ['example/vue/ts/**/*.vue'],
    languageOptions: {
      parserOptions: { parser: plugins['typescript-eslint'].parser }
    }
  },
  {
    files: ['**/*.json'],
    ignores: ['**/package-lock.json', ...jsoncConfigFiles],
    extends: [jsonc.configs['recommended-with-json']]
  },
  {
    files: ['**/*.jsonc', ...jsoncConfigFiles],
    extends: [jsonc.configs['recommended-with-jsonc']]
  },
  {
    ...packageJson.configs.recommended,
    files: ['package.json']
  },
  {
    files: ['**/*.{yml,yaml}'],
    extends: [yml.configs.recommended]
  }
])
