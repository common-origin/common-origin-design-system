---
title: Next.js and server rendering
description: How to collect styles on the server in the Next.js App Router and Pages Router, and what Server Components can do. Read it before setting up a product that renders on the server.
section: Get started
order: 2
covers:
  - rollup.config.mjs
---

Components are styled with styled-components. When a page renders on the server, its styles have to be collected and sent with it, or the page shows unstyled for a moment.

## App Router

Add a registry that collects the styles, from the [Next.js guide](https://nextjs.org/docs/app/guides/css-in-js#styled-components):

```tsx
// app/registry.tsx
'use client'

import { useState, type ReactNode } from 'react'
import { useServerInsertedHTML } from 'next/navigation'
import { ServerStyleSheet, StyleSheetManager } from 'styled-components'

export default function StyledComponentsRegistry({ children }: { children: ReactNode }) {
  const [sheet] = useState(() => new ServerStyleSheet())
  useServerInsertedHTML(() => {
    const styles = sheet.getStyleElement()
    sheet.instance.clearTag()
    return <>{styles}</>
  })
  if (typeof window !== 'undefined') return <>{children}</>
  return <StyleSheetManager sheet={sheet.instance}>{children}</StyleSheetManager>
}
```

Then wrap the app in it, and load the tokens and the font in the same place:

```tsx
// app/layout.tsx
import type { ReactNode } from 'react'
import '@common-origin/design-system/tokens.css'
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/inter/700.css'
import StyledComponentsRegistry from './registry'

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <StyledComponentsRegistry>{children}</StyledComponentsRegistry>
      </body>
    </html>
  )
}
```

## Server Components

The package marks its components as Client Components, so a Server Component can import and render them directly:

```tsx
// app/page.tsx
import { Button, Stack, Typography } from '@common-origin/design-system'

export default function Page() {
  return (
    <Stack direction="column" gap="md" alignItems="flex-start">
      <Typography variant="h1">Welcome</Typography>
      <Button variant="primary">Get started</Button>
    </Stack>
  )
}
```

- **Props that are functions need a Client Component.** Set `onClick`, `onChange` and `linkComponent` in a file that starts with `'use client'`.
- **Tokens are plain data**, so a Server Component can read `tokens`.

## Pages Router

Collect the styles in the document:

```tsx
// pages/_document.tsx
import Document, { type DocumentContext, type DocumentInitialProps } from 'next/document'
import { ServerStyleSheet } from 'styled-components'

export default class MyDocument extends Document {
  static async getInitialProps(ctx: DocumentContext): Promise<DocumentInitialProps> {
    const sheet = new ServerStyleSheet()
    const renderPage = ctx.renderPage
    try {
      ctx.renderPage = () =>
        renderPage({ enhanceApp: (App) => (props) => sheet.collectStyles(<App {...props} />) })
      const initialProps = await Document.getInitialProps(ctx)
      return { ...initialProps, styles: [initialProps.styles, sheet.getStyleElement()] }
    } finally {
      sheet.seal()
    }
  }
}
```

Load the tokens and the font in `pages/_app.tsx`. <!-- verify-docs-ignore: consumer's file -->

## Other frameworks

Anything that renders React on the server needs the same step: collect the styles with the styled-components `ServerStyleSheet` and put them in the page's head. An app that renders only in the browser, such as a plain Vite app, needs nothing.
