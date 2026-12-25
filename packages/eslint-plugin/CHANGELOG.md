# Changelog

## 0.1.0

The first release, for `@common-origin/design-system` 4.0. Every message names the token or component to use instead.

- `no-raw-color`, `no-raw-spacing` and `no-raw-z-index`: hard-coded colours, spacing and z-index where a token exists.
- `no-base-tokens`, `no-deprecated-tokens` and `token-role`: base tokens, deprecated tokens, and colour tokens on a property they aren't for.
- `prefer-component`: a native element, or a styled one, that rebuilds a component the design system has: `button`, `input` by its type (TextField, Checkbox, Switch, SearchField, PasswordField, NumberInput, Slider, Button), `select`, `hr`, `dialog`, `ul`, `ol` and `table`. The map comes from the component manifest.
- A `recommended` config that turns every rule on, as errors except `prefer-component`, which warns.
- A `css` config, with `@eslint/css`: `no-raw-color`, `no-raw-spacing` and `no-raw-z-index` check `.css` files, and name the CSS variable to use.
