import { defineConfig } from 'eslint/config'
import jsonc from 'eslint-plugin-jsonc'
import packageJson from 'eslint-plugin-package-json'
import yml from 'eslint-plugin-yml'
import { munieru } from './index.js'

export default defineConfig([
  { ignores: ['coverage/**'] },
  {
    files: ['**/*.{js,mjs,cjs,ts,mts,cts}'],
    extends: munieru()
  },
  {
    files: ['**/*.json'],
    ignores: ['**/package-lock.json', 'tsconfig.json', '.github/renovate.json'],
    extends: [jsonc.configs['recommended-with-json']]
  },
  {
    files: ['**/*.jsonc', 'tsconfig.json', '.github/renovate.json'],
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
