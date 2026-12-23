// The fixture's stand-in for an API: data kept in localStorage, with a short delay like a network call.
const delay = () => new Promise(resolve => setTimeout(resolve, 150))

export async function read<T>(key: string, fallback: T): Promise<T> {
  await delay()
  const stored = window.localStorage.getItem(key)
  return stored ? (JSON.parse(stored) as T) : fallback
}

export async function write<T>(key: string, value: T): Promise<void> {
  await delay()
  window.localStorage.setItem(key, JSON.stringify(value))
}
