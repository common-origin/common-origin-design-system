// Reference solution: proves the shopping task's acceptance spec can pass. `node evals/run.mjs --reference`
import { useEffect, useState } from 'react'
import { Checkbox, Container, List, ListItem, Stack, Typography } from '@common-origin/design-system'
import { loadShopping, saveShopping, type ShoppingItem } from '../data/shopping'

export default function Shopping() {
  const [items, setItems] = useState<ShoppingItem[] | null>(null)
  const [hideBought, setHideBought] = useState(false)

  useEffect(() => {
    loadShopping().then(setItems)
  }, [])

  const toggleBought = (id: string) => {
    if (!items) return
    const next = items.map(i => (i.id === id ? { ...i, bought: !i.bought } : i))
    setItems(next)
    void saveShopping(next)
  }

  const aisles = items ? [...new Set(items.map(i => i.aisle))] : []

  return (
    <Container>
      <Stack direction="column" gap="lg">
        <Typography variant="h1">Shopping list</Typography>
        {items === null ? (
          <Typography color="subdued">Loading…</Typography>
        ) : (
          <>
            <Checkbox label="Hide bought items" checked={hideBought} onChange={() => setHideBought(h => !h)} />
            {aisles.map(aisle => {
              const shown = items.filter(i => i.aisle === aisle && !(hideBought && i.bought))
              if (!shown.length) return null
              return (
                <Stack key={aisle} direction="column" gap="sm">
                  <Typography variant="h2">{aisle}</Typography>
                  <List dividers>
                    {shown.map(item => (
                      <ListItem
                        key={item.id}
                        primary={item.name}
                        secondary={item.bought ? `${item.quantity} · Bought` : item.quantity}
                        badge={<Checkbox label={`Bought: ${item.name}`} checked={item.bought} onChange={() => toggleBought(item.id)} />}
                      />
                    ))}
                  </List>
                </Stack>
              )
            })}
          </>
        )}
      </Stack>
    </Container>
  )
}
