---
title: Known issues
description: Problems and gaps in the current version, and what to do about each. Read it when something looks wrong, or the system seems to be missing something.
section: Get started
order: 6
covers:
  - src/components/molecules/TextField/TextField.tsx
---

Each of these is open on GitHub, where you can follow it. If something else looks wrong, [report it](https://github.com/common-origin/common-origin-design-system/issues).

## Components

| Issue | What to do |
|---|---|
| **No multi-line text field.** TextField takes one line ([#476](https://github.com/common-origin/common-origin-design-system/issues/476)) | Use a native `<textarea>` with a visible label, styled with tokens |
| **No size token for a form's width** ([#461](https://github.com/common-origin/common-origin-design-system/issues/461)) | Let the form fill its Container |
| **A pressed row looks the same as a hovered one**, in lists, menus and the sidebar ([#496](https://github.com/common-origin/common-origin-design-system/issues/496)) | Nothing: it's a fix for us to make |
| **Every bundle with an icon carries the whole icon set**, because icons are looked up by name ([#253](https://github.com/common-origin/common-origin-design-system/issues/253)) | Nothing yet. Components themselves are left out when you don't import them |

## Docs

| Issue | What to do |
|---|---|
| **Button's `purpose` is listed as `'button'` only** ([#480](https://github.com/common-origin/common-origin-design-system/issues/480)) | `purpose="link"` works, with `url` |
| **Stack and Box don't say what each spacing key measures** ([#475](https://github.com/common-origin/common-origin-design-system/issues/475)) | The issue lists them |

## ESLint plugin

| Issue | What to do |
|---|---|
| **Tokens passed through a file of your own aren't checked** ([#482](https://github.com/common-origin/common-origin-design-system/issues/482)) | Import `tokens` from the package where you use them |
| **Bulleted lists in running text are flagged**, though List isn't for prose ([#478](https://github.com/common-origin/common-origin-design-system/issues/478)) | Turn `prefer-component` off on that line |
