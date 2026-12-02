import type { Linter } from 'eslint'
import packageJson from 'eslint-plugin-package-json'
import vue from 'eslint-plugin-vue'
import { plugins } from 'neostandard'
import { munieru } from './index.js'

const config: Linter.Config[] = [
  { ignores: ['coverage/**'] },
  ...munieru({
    filesJs: ['example/vue/js/**/*.vue'],
    filesTs: ['example/vue/ts/**/*.vue']
  }),
  ...vue.configs['flat/recommended'],
  {
    files: ['example/vue/ts/**/*.vue'],
    languageOptions: {
      parserOptions: { parser: plugins['typescript-eslint'].parser }
    }
  },
  {
    ...packageJson.configs.recommended,
    files: ['package.json']
  }
]

export default config
