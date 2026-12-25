'use strict'
/**
 * @common-origin/eslint-plugin: the design system's rules for products that use it (decision 0066,
 * stage 3). Each message names the token or component to use, so a person or an agent can fix it in
 * one step.
 */
const defaultData = require('./lib/tokens.json')
const defaultComponents = require('./lib/components.json')
const pkg = require('./package.json')
const noRawColor = require('./rules/no-raw-color.cjs')
const noRawSpacing = require('./rules/no-raw-spacing.cjs')
const noRawZIndex = require('./rules/no-raw-z-index.cjs')
const { noBaseTokens, noDeprecatedTokens, tokenRole } = require('./rules/token-reads.cjs')
const preferComponent = require('./rules/prefer-component.cjs')

// Rules that read CSS too, so the css config turns them on for .css files
const CSS_RULES = ['no-raw-color', 'no-raw-spacing', 'no-raw-z-index']

// Warnings, not errors: a product may have a real reason to use the native element (decision 0066, #442)
const WARN = new Set(['prefer-component'])

/** The plugin, built on a set of token data and element map (tests pass their own) */
function createPlugin(data, components = defaultComponents) {
  const plugin = {
    meta: { name: pkg.name, version: pkg.version },
    rules: {
      'no-raw-color': noRawColor(data),
      'no-raw-spacing': noRawSpacing(data),
      'no-raw-z-index': noRawZIndex(data),
      'no-base-tokens': noBaseTokens(data),
      'no-deprecated-tokens': noDeprecatedTokens(data),
      'token-role': tokenRole(data),
      'prefer-component': preferComponent(components.elements),
    },
    configs: {},
  }
  plugin.configs.recommended = {
    name: '@common-origin/recommended',
    plugins: { '@common-origin': plugin },
    rules: Object.fromEntries(Object.keys(plugin.rules).map((rule) => [`@common-origin/${rule}`, WARN.has(rule) ? 'warn' : 'error'])),
  }
  // CSS files, through ESLint's CSS language (@eslint/css, which the product installs). Loaded only
  // when a config asks for it, so products that don't lint CSS don't need it
  Object.defineProperty(plugin.configs, 'css', {
    enumerable: true,
    get() {
      let css
      try {
        css = require('@eslint/css')
      } catch {
        throw new Error('@common-origin/eslint-plugin: configs.css needs @eslint/css. Install it: npm install --save-dev @eslint/css')
      }
      return {
        name: '@common-origin/css',
        files: ['**/*.css'],
        plugins: { css: css.default || css, '@common-origin': plugin },
        language: 'css/css',
        rules: Object.fromEntries(CSS_RULES.map((rule) => [`@common-origin/${rule}`, 'error'])),
      }
    },
  })
  return plugin
}

module.exports = createPlugin(defaultData)
module.exports.createPlugin = createPlugin
