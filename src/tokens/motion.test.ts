import fs from 'fs'
import path from 'path'
import tokens from '@/styles/tokens.json'

// Motion rules (P6, decision 0005): token durations, 300ms maximum, never linear,
// and movement falls back to a fade or an instant change under prefers-reduced-motion.
describe('semantic motion tokens', () => {
  const { motion } = tokens.semantic

  it('keeps every duration at or under 300ms', () => {
    Object.values(motion.duration).forEach((value) => {
      expect(value).toMatch(/^\d+ms$/)
      expect(parseInt(value, 10)).toBeLessThanOrEqual(300)
    })
  })

  it('keeps delays apart from durations: waits before something starts, in ms', () => {
    // A delay isn't motion, so the 300ms limit doesn't apply (#326); it must never be used as a
    // transition or animation duration, which the duration group covers
    Object.values(motion.delay).forEach((value) => expect(value).toMatch(/^\d+ms$/))
    expect(motion.delay.hint).toBe('500ms')
  })

  it('never uses linear easing', () => {
    const values = [...Object.values(motion.easing), ...Object.values(motion.transition)]
    values.forEach((value) => expect(value).not.toMatch(/\blinear\b/))
  })
})

describe('component motion', () => {
  const componentsDir = path.join(__dirname, '../components')

  const sources = (dir: string): string[] =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) return sources(full)
      return /\.tsx?$/.test(entry.name) && !/\.(test|docs)\.tsx?$/.test(entry.name) ? [full] : []
    })

  const files = sources(componentsDir).map((file) => ({
    name: path.relative(componentsDir, file),
    source: fs.readFileSync(file, 'utf8'),
  }))

  // Every transition/animation value, including multiline declarations, longhands
  // (transition-duration, animation-timing-function, …) and JSX props (transition="…").
  // Token interpolations (`${…}`) are dropped so only literal text is left to check.
  const motionValues = (source: string): string[] => {
    const css = Array.from(source.matchAll(/\b(?:transition|animation)(?:-[a-z-]+)?\s*:\s*([^;`{}]*(?:\$\{[^}]*\}[^;`{}]*)*)/g))
    const props = Array.from(source.matchAll(/\b(?:transition|animation)=\{?\s*["'`]([^"'`]*)["'`]/g))
    return [...css, ...props].map((match) => match[1].replace(/\s+/g, ' ').trim())
  }
  const literal = (value: string) => value.replace(/\$\{[^}]*\}/g, '')

  // AgentInput's working ring rotates continuously, so it is linear and longer than 300ms (decision 0010)
  const allowed = [{ file: 'molecules/AgentInput/AgentInput.tsx', value: '${rotateRing} 1300ms linear infinite' }]

  it('takes durations and easings from tokens, not literals', () => {
    const offenders = files.flatMap(({ name, source }) =>
      motionValues(source)
        .filter((value) => /\d+m?s\b|\bease(-in|-out|-in-out)?\b|\blinear\b|cubic-bezier|steps\(/.test(literal(value)))
        .filter((value) => !allowed.some((a) => a.file === name && a.value === value))
        .map((value) => `${name}: ${value}`)
    )
    expect(offenders).toEqual([])
  })

  it('gives every component that moves a reduced-motion fallback', () => {
    // Moves = keyframes that transform or change size, or a transition on transform, size, or `all`
    // (including the deprecated `all` composites, and motion.transition.press, which transforms)
    const moves = (source: string) =>
      Array.from(source.matchAll(/keyframes`([^`]*)`/g)).some((m) => /\b(transform|max-height|height|width|padding|margin|border-width)\b/.test(m[1])) ||
      motionValues(source).some((value) =>
        /\b(transform|max-height|height|width|padding|margin|border-width|all)\b|transition\.(fast|normal|slow|press)/.test(value)
      )

    // Moves only through values a consumer passes in (so the consumer owns the fallback), or
    // handles reduced motion another way, with the reason given
    const exempt: Record<string, string> = {
      'atoms/Box/Box.tsx': 'transition and hoverTransform are consumer-supplied props',
      // Chooses its exit when dismissed, from prefersReducedMotion() (tested in Alert.test.tsx), so
      // a preference change mid-exit can't swap animations and flash the faded alert back
      'molecules/Alert/Alert.tsx': 'reduced motion is chosen in JavaScript when the exit starts',
    }

    const missing = files
      .filter(({ name, source }) => moves(source) && !exempt[name])
      // A CSS fallback through the shared helper, not just a matchMedia check in JavaScript. A bare
      // @media query would miss data-co-motion="reduced" regions (#226)
      .filter(({ source }) => !/\$\{reducedMotion`/.test(source))
      .map(({ name }) => name)
    expect(missing).toEqual([])
  })

  // The helper also matches data-co-motion="reduced" regions; a bare media query doesn't (#226)
  it('writes reduced-motion styles through the reducedMotion helper only', () => {
    expect(files.filter(({ source }) => /@media\s*\(prefers-reduced-motion/.test(source)).map(({ name }) => name)).toEqual([])
  })
})

// Decision 0037: transitions name their properties, and exits accelerate
describe('motion grammar (decision 0037)', () => {
  const componentsDir = path.join(__dirname, '../components')
  const sources = (dir: string): string[] =>
    fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) return sources(full)
      return /\.tsx?$/.test(entry.name) && !/\.(test|docs)\.tsx?$/.test(entry.name) ? [full] : []
    })

  it('no component transitions every property (`transition: all`)', () => {
    const offenders = sources(componentsDir)
      .flatMap((file) =>
        Array.from(fs.readFileSync(file, 'utf8').matchAll(/\btransition\s*:\s*all\b|motion\.transition\.(fast|normal|slow)\b/g)).map(
          () => path.relative(componentsDir, file)
        )
      )
    expect(offenders).toEqual([])
  })

  it('the shared exit accelerates', () => {
    const styleUtils = fs.readFileSync(path.join(__dirname, '../lib/styleUtils.ts'), 'utf8')
    const exit = styleUtils.match(/export const exitAnimation = css`([^`]*)`/)?.[1] ?? ''
    expect(exit).toContain('motion.easing.accelerate')
  })

  it('accelerate eases in, the opposite of decelerate', () => {
    expect(tokens.semantic.motion.easing.accelerate).toBe('ease-in')
    expect(tokens.semantic.motion.easing.decelerate).toBe('ease-out')
  })
})
