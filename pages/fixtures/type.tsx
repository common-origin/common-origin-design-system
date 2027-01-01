import Head from 'next/head'
import { Typography, type TypographyProps } from '../../src/components'

// Test fixture for e2e/type-sizes.spec.ts (#484): every text style, each with a long word, so the
// spec can check sizes either side of the phone switch and that headings fit a 320px screen. Not
// part of the docs navigation, and not indexed.
const variants: NonNullable<TypographyProps['variant']>[] = [
  'display', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'subtitle', 'body', 'small', 'overline', 'caption', 'label',
]

export default function TypeFixture() {
  return (
    <>
      <Head>
        <title>Type sizes fixture</title>
        <meta name="robots" content="noindex" />
      </Head>
      <main style={{ padding: 16 }}>
        {variants.map((variant) => (
          <div key={variant} data-type={variant}>
            {/* Display is for short hero titles: at 48px bold, 12 wide letters don't fit a 320px screen */}
            <Typography variant={variant} as="p">{variant === 'display' ? 'Notifications' : 'Impermanence'}</Typography>
          </div>
        ))}
      </main>
    </>
  )
}
