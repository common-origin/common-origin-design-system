/**
 * @jest-environment node
 */
// The check that docs name only tokens, CSS variables, icons and colours that exist (#491): each
// kind of mistake is caught, and the ways docs rightly write names pass.

/* eslint-disable @typescript-eslint/no-require-imports */
const { checkText, isChecked } = require('./verify-doc-names.cjs')
/* eslint-enable @typescript-eslint/no-require-imports */

const problems = (text: string, file = 'docs/example.md'): string[] =>
  checkText(file, text).map(({ problem }: { problem: string }) => problem)

describe('verify-doc-names', () => {
  it.each([
    ['a full token path', 'Use `semantic.color.text.subdued`.', 'token semantic.color.text.subdued'],
    ['a path with tokens. in front', 'Use `tokens.semantic.elevation.low`.', 'token semantic.elevation.low'],
    ['a short name', 'Fills use `fill.subtle`.', 'token fill.subtle'],
    ['a retired group', 'Hover is `background.surface`.', 'token background.surface'],
    ['a retired key on its own', 'Hover is `hover-overlay`.', 'token hover-overlay'],
    ['a base ramp step', 'Text is `gray.1300`.', 'token gray.1300'],
    ['a type path', "`keyof Tokens['semantic']['zIndex']`", 'token semantic.zIndex'],
    ['a CSS variable', '`var(--co-semantic-color-text-subdued)`', 'CSS variable --co-semantic-color-text-subdued'],
    ['a CSS variable pattern', '`--co-semantic-zindex-*`', 'CSS variable --co-semantic-zindex-*'],
    ['an icon', '`<IconButton iconName="plus" />`', 'icon "plus"'],
    ['a colour', 'Near-black is `#212529`.', 'colour #212529, which no token has'],
    ['a short colour', 'A `1px solid #ccc` edge.', 'colour #ccc, which no token has'],
  ])('reports %s that does not exist', (_what, text, problem) => {
    expect(problems(text)).toEqual([problem])
  })

  it('checks code blocks, and the plain prose of component docs', () => {
    expect(problems('```css\ncolor: var(--co-semantic-nope);\n```')).toEqual(['CSS variable --co-semantic-nope'])
    const docs = 'src/components/atoms/X/X.docs.tsx'
    expect(problems("colorContrast: 'text.interactive on background.interactive-subtle'", docs)).toEqual(
      expect.arrayContaining(['token text.interactive', 'token background.interactive-subtle'])
    )
    expect(problems("description: 'the light-blue interactive-subtle fill'", docs)).toEqual(['token interactive-subtle'])
    expect(problems("style={{ color: '#666' }}", docs)).toEqual(['colour #666, which no token has'])
  })

  it.each([
    '`semantic.color.text.muted`, `text.muted`, `fill.accent-muted-hover`, `radius.md`, `gray.1200`',
    '`motion.duration.fast`, `duration.fast`, `base.opacity.scrim`, `component.button.*`',
    '`space.inset.{xs…2xl}`, `size.{n}`, `tokens.semantic.space[300]`, `semantic.typography[token]`',
    '`--co-semantic-color-text-default`, `--co-semantic-*`, `var(--co-base-…)`',
    'See #491 and [#99](https://github.com/x/y/issues/99#issue-abc), or `tokens.json` and `base.md`',
    'The logo is `#000000`, and the page `#fcfcfc`.',
    '`sd.buildAllPlatforms()`, `log.warnings`, `controlHeights.test.tsx`',
    'Before 3.0 it was `background.surface`. <!-- verify-names-ignore: history -->',
  ])('accepts %s', text => {
    expect(problems(text)).toEqual([])
  })

  it('reads guidance, and leaves out history and generated files', () => {
    for (const file of ['README.md', 'docs/foundation/visual-language.md', 'docs/guides/dark-mode.md', 'skills/common-origin/SKILL.md'])
      expect([file, isChecked(file)]).toEqual([file, true])
    for (const file of ['CHANGELOG.md', 'docs/foundation/decisions/0016-x.md', 'docs/release-notes/v3.0.0.md', 'tokens/color.md', 'guides/density.md', 'src/index.ts'])
      expect([file, isChecked(file)]).toEqual([file, false])
  })
})
