import createConfig from './index.js'

export default [
  { ignores: ['coverage/**'] },
  ...createConfig()
]
