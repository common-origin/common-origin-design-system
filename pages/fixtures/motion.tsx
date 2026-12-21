import Head from 'next/head'
import { ProgressBar, Stack } from '../../src/components'

// Test fixture for e2e/motion.spec.ts (#226): the same moving component and a motion.distance
// probe outside any region and inside a data-co-motion="reduced" one. Not part of the docs
// navigation, and not indexed.
function Sample({ name }: { name: string }) {
  return (
    <div data-sample={name} style={{ width: 320 }}>
      <ProgressBar value={40} aria-label={`Progress ${name}`} />
      {/* Its left margin is motion.distance.sm, so the browser resolves the mode's value */}
      <div data-distance style={{ marginLeft: 'var(--co-semantic-motion-distance-sm)', height: 1 }} />
    </div>
  )
}

export default function MotionFixture() {
  return (
    <>
      <Head>
        <title>Motion fixture</title>
        <meta name="robots" content="noindex" />
      </Head>
      <main style={{ padding: 24 }}>
        <Stack direction="column" gap="lg">
          <Sample name="standard" />
          <div data-co-motion="reduced">
            <Sample name="reduced" />
          </div>
        </Stack>
      </main>
    </>
  )
}
