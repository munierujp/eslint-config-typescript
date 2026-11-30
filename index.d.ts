import type { Linter } from 'eslint'

export interface Options {
  /** Additional files to which JavaScript and JSDoc rules apply, such as Vue SFCs. */
  filesJs?: string[]
  /** Additional files to which TypeScript and TSDoc rules apply, such as Vue SFCs. */
  filesTs?: string[]
  /** Enable JSX-specific configs and the default .jsx/.tsx file patterns. */
  jsx?: boolean
}

/**
 * Create a flat config. Place framework parser configs after the returned configs.
 * @param options - File patterns and JSX configuration.
 * @returns The flat config array.
 */
export default function createConfig (options?: Options): Linter.Config[]
