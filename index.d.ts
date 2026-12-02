import type { Linter } from 'eslint'

export interface Options {
  /** Additional files to which JavaScript and JSDoc rules apply. */
  filesJs?: string[]
  /** Additional files to which TypeScript and TSDoc rules apply. */
  filesTs?: string[]
  /** Enable JSX-specific configs and the default .jsx/.tsx file patterns. */
  jsx?: boolean
}

/**
 * Create a flat config. Place framework parser configs after the returned configs.
 * @param options - File patterns and JSX configuration.
 * @returns The flat config array.
 */
export function munieru (options?: Options): Linter.Config[]
