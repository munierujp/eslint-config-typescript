import vue from 'eslint-plugin-vue'
import { plugins } from 'neostandard'
import createConfig from './index.js'

export default [
  { ignores: ['coverage/**'] },
  ...createConfig({
    filesJs: ['example/javascript/**/*.vue'],
    filesTs: ['example/typescript/**/*.vue']
  }),
  ...vue.configs['flat/recommended'],
  {
    files: ['example/typescript/**/*.vue'],
    languageOptions: {
      parserOptions: { parser: plugins['typescript-eslint'].parser }
    }
  }
]
