import { useSyncExternalStore } from 'react'
import { useRouter } from 'next/router'

// Nothing to subscribe to: only the snapshot's server and client values matter
const subscribe = () => () => {}

/**
 * Whether the page can use the router's query. The docs pages are prerendered without their
 * query, so the server renders as if the router weren't ready. On the client, `router.isReady` is
 * already true at hydration for a URL with no query (`/patterns`), so a page that branched on it
 * would render differently from the server's HTML. This also waits until hydration is over (#368):
 * React renders with the server snapshot (false) while hydrating, then with the client one (true).
 */
export function useRouterReady(): boolean {
  const router = useRouter()
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false)
  return hydrated && router.isReady
}
