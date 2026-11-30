import vue from 'eslint-plugin-vue'
import { plugins } from 'neostandard'
import createConfig from './index.js'

export default [
  { ignores: ['coverage/**'] },
  ...createConfig({
    filesJs: ['example/js/**/*.vue'],
    filesTs: ['example/ts/**/*.vue']
  }),
  ...vue.configs['flat/recommended'],
  {
    files: ['example/ts/**/*.vue'],
    languageOptions: {
      parserOptions: { parser: plugins['typescript-eslint'].parser }
    }
  }
]
