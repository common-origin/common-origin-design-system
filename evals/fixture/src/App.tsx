import type { ComponentType } from 'react'

// Each file in src/pages is a page, served at /<file name>
const pages = import.meta.glob<{ default: ComponentType }>('./pages/*.tsx', { eager: true })

export function App() {
  const name = window.location.pathname.replace(/^\/+|\/+$/g, '') || 'index'
  const Page = pages[`./pages/${name}.tsx`]?.default
  return Page ? <Page /> : <p>No page at /{name}</p>
}
