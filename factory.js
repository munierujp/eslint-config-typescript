// @ts-check

import { javascript } from './configs/javascript.js'

/**
 * @param {import('./index.d.ts').Options} [options] - 対象ファイルとJSXの設定
 * @returns {import('eslint').Linter.Config[]} 利用先の設定と組み合わせるFlat Config
 */
export function munieru (options = {}) {
  return javascript(options)
}
