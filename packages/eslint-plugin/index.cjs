'use strict'
/**
 * @common-origin/eslint-plugin: the design system's rules for products that use it (decision 0066,
 * stage 3). Each message names the token to use, so a person or an agent can fix it in one step.
 */
const defaultData = require('./lib/tokens.json')
const pkg = require('./package.json')
const noRawColor = require('./rules/no-raw-color.cjs')
const noRawSpacing = require('./rules/no-raw-spacing.cjs')
const noRawZIndex = require('./rules/no-raw-z-index.cjs')
const { noBaseTokens, noDeprecatedTokens, tokenRole } = require('./rules/token-reads.cjs')

/** The plugin, built on a set of token data (tests pass their own) */
function createPlugin(data) {
  const plugin = {
    meta: { name: pkg.name, version: pkg.version },
    rules: {
      'no-raw-color': noRawColor(data),
      'no-raw-spacing': noRawSpacing(data),
      'no-raw-z-index': noRawZIndex(data),
      'no-base-tokens': noBaseTokens(data),
      'no-deprecated-tokens': noDeprecatedTokens(data),
      'token-role': tokenRole(data),
    },
    configs: {},
  }
  plugin.configs.recommended = {
    name: '@common-origin/recommended',
    plugins: { '@common-origin': plugin },
    rules: Object.fromEntries(Object.keys(plugin.rules).map((rule) => [`@common-origin/${rule}`, 'error'])),
  }
  return plugin
}

module.exports = createPlugin(defaultData)
module.exports.createPlugin = createPlugin
