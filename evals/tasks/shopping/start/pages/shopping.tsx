import { useEffect, useState } from 'react'
import { Container, List, ListItem, Stack, Typography } from '@common-origin/design-system'
import { loadShopping, type ShoppingItem } from '../data/shopping'

export default function Shopping() {
  const [items, setItems] = useState<ShoppingItem[] | null>(null)

  useEffect(() => {
    loadShopping().then(setItems)
  }, [])

  return (
    <Container>
      <Stack direction="column" gap="lg">
        <Typography variant="h1">Shopping list</Typography>
        {items === null ? (
          <Typography color="subdued">Loading…</Typography>
        ) : (
          <List dividers>
            {items.map(item => (
              <ListItem key={item.id} primary={item.name} secondary={item.quantity} />
            ))}
          </List>
        )}
      </Stack>
    </Container>
  )
}
