import vue from 'eslint-plugin-vue'
import { plugins } from 'neostandard'
import createConfig from './index.js'

export default [
  { ignores: ['coverage/**'] },
  ...createConfig({
    filesJs: ['example/vue/js/**/*.vue'],
    filesTs: ['example/vue/ts/**/*.vue']
  }),
  ...vue.configs['flat/recommended'],
  {
    files: ['example/vue/ts/**/*.vue'],
    languageOptions: {
      parserOptions: { parser: plugins['typescript-eslint'].parser }
    }
  }
]
