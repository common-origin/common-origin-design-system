# @common-origin/eslint-plugin

ESLint rules for products built on [`@common-origin/design-system`](https://www.npmjs.com/package/@common-origin/design-system). They catch hard-coded values where a design token exists, and tokens used for the wrong job. Every message names the token to use instead, so a person or a coding agent can fix it in one step.

```text
Hard-coded spacing 24px on padding. Use tokens.semantic.space.inset['2xl'] (24px) or tokens.semantic.space['600'] (24px).
tokens.semantic.color.text.default is a text colour, not for background-color (decision 0031). Use tokens.semantic.color.fill.* or tokens.semantic.surface.*.
```

## Install

```bash
npm install --save-dev @common-origin/eslint-plugin
```

It needs ESLint 9 or later, with a flat config (`eslint.config.mjs`):

```js
import commonOrigin from '@common-origin/eslint-plugin'

export default [
  // …your other configs
  commonOrigin.configs.recommended,
]
```

`recommended` turns every rule on as an error. To adopt it in a product with existing hard-coded values, set the rules you're not ready for to `warn`:

```js
{
  rules: { '@common-origin/no-raw-spacing': 'warn' },
}
```

Turn the rules off for files that can't use tokens, such as HTML emails, which need inline values:

```js
{
  files: ['src/emails/**'],
  rules: Object.fromEntries(Object.keys(commonOrigin.rules).map((rule) => [`@common-origin/${rule}`, 'off'])),
}
```

## Rules

| Rule | Catches | The fix it names |
|---|---|---|
| `no-raw-color` | hex, `rgb()` and `hsl()` colours in styles and style objects | the token with the same colour for that property, or the token family the property takes |
| `no-raw-spacing` | px and rem values on `padding`, `margin` and `gap` | the `space` token with that value (`space.inset` for padding), or the two nearest on the 4px grid |
| `no-raw-z-index` | z-index values other than -1, 0 and 1 | the `layer` token with that value, or the list of layers |
| `no-base-tokens` | `tokens.base.*` | the semantic token built on that base token |
| `no-deprecated-tokens` | deprecated tokens | the token that replaces it |
| `token-role` | a colour token on a property it isn't for, such as a border colour on a background | the token families that property takes |

The rules read styled-components templates (`styled.div`, `css`, `keyframes`, `createGlobalStyle`) and style objects (`style={{ … }}`). They follow `tokens` imported from `@common-origin/design-system` or `@common-origin/design-system/tokens`, including variables taken from it (`const { color } = tokens.semantic`).

The token data comes from the design system's tokens when the plugin is released. Keep the plugin's version current with the design system's.

## Why these rules

They're the design system's own guards, for products: tokens, not values (principle P3); base tokens only build semantic ones (decision 0014); colour tokens are named by the property they're for (decision 0031); layers come from tokens (decision 0013). See the [design system's foundation](https://github.com/common-origin/common-origin-design-system/tree/main/docs/foundation) for the reasoning.
