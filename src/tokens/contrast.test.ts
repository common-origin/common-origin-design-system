import { execFileSync } from 'child_process'
import { readFileSync } from 'fs'
import lightTokens from '@/styles/tokens.json'
import darkTokens from '@/styles/tokens.theme-dark.json'
import { contrastRatio, opaque } from '../test-utils/contrast'
import { measure, pairings } from './pairings'
import semantic from './semantic/index.json'

// Both themes, resolved (#359). One set of colour rules makes the same pairings in each theme
// (decision 0056), so every pairing below runs against both.
const themes = [
  ['light', lightTokens],
  ['dark', darkTokens as unknown as typeof lightTokens],
] as const

describe.each(themes)('token contrast (%s)', (theme, tokens) => {
  const { surface } = tokens.semantic
  const { gray } = tokens.base.color
  // The page, raised and overlay surfaces. Light's raised and overlay are white
  const surfaces = [surface.base, surface.raised, surface.overlay]
  // The surface furthest from primary text: white in light, the page in dark. The alpha twins
  // composite over it to their solid steps, and each ramp step moves further from it
  const backdrop = surfaces.reduce((a, b) => (contrastRatio(gray[1200], b) > contrastRatio(gray[1200], a) ? b : a))
  const contrast = (a: string, b: string) => contrastRatio(a, b, backdrop)
  const { input } = tokens.component

  it('composites over white in light and over the page in dark', () => {
    expect(backdrop).toBe(theme === 'light' ? tokens.base.color.white : gray[100])
  })

  // Placeholder text isn't disabled text, so it isn't exempt from SC 1.4.3 (#145)
  it('keeps input placeholder text at 4.5:1 or more on the input fill', () => {
    expect(contrast(input.placeholder.textColor, input.default.backgroundColor)).toBeGreaterThanOrEqual(4.5)
  })

  // A resting control's border shows where the control is, so it needs 3:1 against the fill and
  // the surfaces (SC 1.4.11, decision 0025). Disabled borders are exempt
  it('keeps the resting input border at 3:1 or more on the input fill and every surface', () => {
    for (const background of [input.default.backgroundColor, ...surfaces]) {
      expect(contrast(input.default.borderColor, background)).toBeGreaterThanOrEqual(3)
    }
  })

  // Each grey step's job sets its contrast (decision 0040): 800 can be a control edge, and 1100 can
  // be text on every background and fill step. Each step moves further from the backdrop.
  describe('the grey ramp', () => {
    const steps = Object.keys(gray).sort((a, b) => Number(a) - Number(b)) as (keyof typeof gray)[]

    it('keeps the strong border at 3:1 or more on the page steps and every surface', () => {
      for (const background of [...surfaces, gray[100], gray[200]]) {
        expect(contrast(gray[800], background)).toBeGreaterThanOrEqual(3)
      }
    })

    it('keeps secondary text at 4.5:1 or more on every background and fill step and surface', () => {
      for (const background of [...surfaces, gray[100], gray[200], gray[300], gray[400], gray[500]]) {
        expect(contrast(gray[1100], background)).toBeGreaterThanOrEqual(4.5)
      }
    })

    it('has 12 steps, each further from the backdrop than the one before', () => {
      expect(steps).toEqual(['100', '200', '300', '400', '500', '600', '700', '800', '900', '1000', '1100', '1200'])
      const values = steps.map((step) => contrast(gray[step], backdrop))
      values.slice(1).forEach((value, i) => expect(value).toBeGreaterThan(values[i]))
    })

    it('makes each alpha twin the ramp’s 1200 at the opacity that composites over the backdrop to its step', () => {
      const alpha = tokens.base.color['gray-alpha']
      const ink = [1, 3, 5].map((i) => parseInt(gray[1200].slice(i, i + 2), 16))
      for (const step of steps) {
        expect(alpha[step].match(/[\d.]+/g)!.slice(0, 3).map(Number)).toEqual(ink)
        // Rounded to a whole channel value, as a browser would
        expect(opaque(alpha[step], backdrop)).toBe(gray[step])
      }
    })
  })

  // Each hue step has the grey step's job and its contrast with the backdrop (decision 0044), so
  // the grey ramp's floors hold in every hue
  describe.each(['accent', 'success', 'warning', 'serious', 'danger', 'ai', 'olive', 'periwinkle', 'rose', 'magenta'] as const)(
    'the %s ramp',
    (name) => {
      const ramp = tokens.base.color[name]
      // The numbered steps; a role ramp also has its solid fill (decision 0056)
      const steps = Object.keys(ramp)
        .filter((key) => /^\d+$/.test(key))
        .sort((a, b) => Number(a) - Number(b)) as (keyof typeof gray & keyof typeof ramp)[]

      it('matches the grey ramp’s contrast with the backdrop at every step, within 2%', () => {
        expect(steps).toEqual(Object.keys(gray).sort((a, b) => Number(a) - Number(b)))
        for (const step of steps) {
          expect(Math.abs(contrast(ramp[step], backdrop) / contrast(gray[step], backdrop) - 1)).toBeLessThan(0.02)
        }
      })

      it('keeps the strong border at 3:1 or more on its own and the grey page steps and every surface', () => {
        for (const background of [...surfaces, ramp[100], ramp[200], gray[100], gray[200]]) {
          expect(contrast(ramp[800], background)).toBeGreaterThanOrEqual(3)
        }
      })

      it('keeps secondary text at 4.5:1 or more on its own and the grey background and fill steps and every surface', () => {
        const fills = ['100', '200', '300', '400', '500'] as const
        for (const background of [...surfaces, ...fills.map((step) => ramp[step]), ...fills.map((step) => gray[step])]) {
          expect(contrast(ramp[1100], background)).toBeGreaterThanOrEqual(4.5)
        }
      })

      it('makes each alpha twin composite over the backdrop to its step', () => {
        const alpha = tokens.base.color[`${name}-alpha`]
        for (const step of steps) {
            // Rounded to a whole channel value, as a browser would
          expect(opaque(alpha[step], backdrop)).toBe(ramp[step])
        }
      })
    }
  )

  // Every semantic pairing (decision 0033, #203): the paths each colour's pairsWith lists, at the
  // WCAG minimum, 4.5:1 for text and 3:1 for icons, borders and marks. The docs tokens page shows
  // the same numbers from the same data
  describe('the semantic pairings', () => {
    const measured = measure(tokens)
    const ratio = (token: string, on: string) =>
      measured.find((pairing) => pairing.token === `semantic.color.${token}` && pairing.on === on)?.ratio

    it('meet their floor', () => {
      expect(measured.length).toBeGreaterThan(100)
      const problems = measured
        .filter((pairing) => pairing.ratio < pairing.floor)
        .map((pairing) => `${pairing.token} on ${pairing.on}: ${pairing.ratio.toFixed(2)}:1, below ${pairing.floor}:1`)
      expect(problems).toEqual([])
    })

    // Icons that stand in for text keep text's 4.5:1 (decisions 0048, 0056)
    it.each(['icon.muted', 'icon.inverse', 'icon.on-fill'])('keeps %s at 4.5:1 or more wherever it pairs', (token) => {
      const own = measured.filter((pairing) => pairing.token === `semantic.color.${token}`)
      expect(own.length).toBeGreaterThan(0)
      for (const pairing of own) expect(pairing.ratio).toBeGreaterThanOrEqual(4.5)
    })

    // Primary text keeps light's 15:1 on the page (decision 0048)
    it('keeps primary text at 15:1 or more on the page', () => {
      expect(ratio('text.default', 'semantic.surface.base')).toBeGreaterThanOrEqual(15)
    })
  })

  // Chart colours (decision 0043): the pairings above hold the series and diverging marks at 3:1.
  // The pale ends of the sequential and diverging scales are exempt: they stand for values near the
  // bottom or the middle, and charts label them.
  describe('the data colours', () => {
    const { data } = tokens.semantic.color

    it('keeps a neutral centre on the diverging scale', () => {
      expect(data.diverging.balance['3']).toBe(gray[300])
    })

    it('moves the sequential scale further from the backdrop step by step', () => {
      const steps = (['1', '2', '3', '4', '5'] as const).map((step) => contrast(data.sequential.periwinkle[step], backdrop))
      steps.slice(1).forEach((value, i) => expect(value).toBeGreaterThan(steps[i]))
    })
  })

  // Inverse content is the page end of the grey ramp (decision 0049)
  it('takes inverse content from gray.100', () => {
    const { text, icon } = tokens.semantic.color
    expect(text.inverse).toBe(gray[100])
    expect(icon.inverse).toBe(gray[100])
  })
})

describe('token contrast (either theme)', () => {
  const tokens = lightTokens

  // A strong fill's states mix its content colour in at the state-layer opacity (decision 0048)
  it('builds the strong fill states from fill.emphasis, text.inverse and opacity.state', () => {
    const { button } = tokens.component
    const { opacity, color } = tokens.semantic
    expect(opacity.state).toEqual({ hover: '0.08', pressed: '0.12' })
    expect(button.hover.backgroundColor).toBe(`color-mix(in srgb, ${color.fill.emphasis}, ${color.text.inverse} calc(0.08 * 100%))`)
    expect(button.active.backgroundColor).toBe(`color-mix(in srgb, ${color.fill.emphasis}, ${color.text.inverse} calc(0.12 * 100%))`)
  })

  // White is base.color.white, off the ramps (decision 0049). Light's raised surface is white
  it('takes white from base.color.white', () => {
    const { base, semantic } = tokens
    expect(base.color.white).toBe('#ffffff')
    expect(semantic.surface.raised).toBe(base.color.white)
    // 3.0 removes neutral.*, so the semantic and component tiers must not reference its white
    for (const tier of ['semantic', 'component']) {
      expect(readFileSync(`src/tokens/${tier}/index.json`, 'utf8')).not.toContain('neutral.000')
    }
  })

  // Firefox renders placeholders at 0.54 opacity by default, which would cut that contrast to about
  // 2.6:1, so every ::placeholder rule in the components resets it
  it('sets opacity: 1 in every ::placeholder rule', () => {
    let files = ''
    try {
      files = execFileSync('git', ['grep', '-l', '::placeholder', '--', 'src/components', ':!*.test.tsx', ':!*.docs.tsx'], { encoding: 'utf8' })
    } catch (error) {
      if ((error as { status?: number }).status !== 1) throw error
    }
    const missing = files.trim().split('\n').filter(Boolean).flatMap((file) =>
      // The rule body runs to the brace on its own line; `${…}` interpolations close inside it
      [...readFileSync(file, 'utf8').matchAll(/::placeholder\s*\{([\s\S]*?)\n\s*\}/g)]
        .filter((match) => !/opacity:\s*1\s*;/.test(match[1]))
        .map(() => file)
    )
    expect(missing).toEqual([])
  })
})

// Pairings are data and contrast is computed, never typed (decision 0033)
describe('pairsWith (decision 0033)', () => {
  type Source = { [key: string]: Source | string | undefined }
  const sourceAt = (path: string) =>
    path.split('.').reduce<Source | undefined>((node, key) => node?.[key] as Source | undefined, semantic as unknown as Source)

  it('points at semantic colours that exist and are not deprecated', () => {
    const problems = pairings().flatMap(({ token, on }) => {
      const target = sourceAt(on)
      if (!target || typeof target !== 'object' || !('$value' in target)) return [`${token}: pairsWith ${on} doesn't exist`]
      if (target.$deprecated !== undefined) return [`${token}: pairsWith ${on} is deprecated`]
      if (!/^semantic\.(color|surface)\./.test(on)) return [`${token}: pairsWith ${on} isn't a semantic colour`]
      return []
    })
    expect(problems).toEqual([])
  })

  // Removing a pairing would drop its contrast check without a failure, so every foreground
  // colour must list its pairings unless it's exempt here, with the reason
  it('lists pairings for every foreground colour, except the exempt ones', () => {
    const EXEMPT: { path: RegExp; reason: string }[] = [
      { path: /^semantic\.color\.(text|icon)\.disabled$/, reason: 'Disabled content is exempt from the contrast minimum (WCAG 1.4.3)' },
      { path: /^semantic\.color\.border\.(default|none)$/, reason: 'Dividers and decorative outlines, below 3:1 by design (decision 0025)' },
      { path: /^semantic\.color\.category\.[a-z]+-(strong|muted)$/, reason: 'Fills that text and icons sit on; their content lists them' },
      { path: /^semantic\.color\.data\.diverging\.balance\.3$/, reason: 'The neutral centre of a labelled scale (decision 0043)' },
      { path: /^semantic\.color\.data\.sequential\./, reason: 'Pale ends stand for values near the bottom, and charts label them (decision 0043)' },
    ]
    const paired = new Set(pairings().map((pairing) => pairing.token))
    const missing: string[] = []
    const walk = (node: Source, path: string[]) => {
      for (const [key, child] of Object.entries(node)) {
        if (key.startsWith('$') || !child || typeof child !== 'object') continue
        const at = [...path, key]
        if (!('$value' in child)) walk(child, at)
        else {
          const token = at.join('.')
          if (!paired.has(token) && !EXEMPT.some(({ path: exempt }) => exempt.test(token))) missing.push(token)
        }
      }
    }
    for (const group of ['text', 'icon', 'border', 'category', 'data']) {
      walk(sourceAt(`semantic.color.${group}`) as Source, ['semantic', 'color', group])
    }
    expect(missing).toEqual([])
  })

  it('leaves measured ratios out of the semantic descriptions', () => {
    const typed: string[] = []
    const walk = (node: Source, path: string[]) => {
      for (const [key, child] of Object.entries(node)) {
        if (key === '$description' && typeof child === 'string' && /\d\.\d\d:1/.test(child)) typed.push(path.join('.'))
        else if (!key.startsWith('$') && child && typeof child === 'object') walk(child, [...path, key])
      }
    }
    walk(semantic as unknown as Source, [])
    expect(typed).toEqual([])
  })
})
