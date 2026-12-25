# Changelog

## Unreleased

- `prefer-component`: warns where a native element, or a styled one, rebuilds a component the design system has, and names the component: `button`, `input` by its type (Checkbox, Switch, TextField, SearchField, PasswordField, NumberInput, Slider), `select`, `hr`, `dialog`, `ul`, `ol` and `table`. The map comes from the component manifest. It warns in `recommended`.
- A `css` config, with `@eslint/css`: `no-raw-color`, `no-raw-spacing` and `no-raw-z-index` check `.css` files, and name the CSS variable to use.

## 0.1.0

The first release: `no-raw-color`, `no-raw-spacing`, `no-raw-z-index`, `no-base-tokens`, `no-deprecated-tokens` and `token-role`, and a `recommended` config that turns them all on.
