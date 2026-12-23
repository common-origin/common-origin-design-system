// Reference solution: proves the pantry task's acceptance spec can pass. `node evals/run.mjs --reference`
import { useEffect, useState } from 'react'
import { Button, Checkbox, Container, EmptyState, IconButton, List, ListItem, Modal, Stack, TextField, Typography } from '@common-origin/design-system'
import { loadPantry, savePantry, type PantryItem } from '../data/pantry'

export default function Pantry() {
  const [items, setItems] = useState<PantryItem[] | null>(null)
  const [name, setName] = useState('')
  const [confirming, setConfirming] = useState(false)

  useEffect(() => {
    loadPantry().then(setItems)
  }, [])

  const update = (next: PantryItem[]) => {
    setItems(next)
    void savePantry(next)
  }

  const add = () => {
    const trimmed = name.trim()
    if (!trimmed || !items) return
    update([...items, { id: crypto.randomUUID(), name: trimmed, useSoon: false }])
    setName('')
  }

  return (
    <Container>
      <Stack direction="column" gap="lg">
        <Typography variant="h1">Pantry</Typography>
        <form
          onSubmit={e => {
            e.preventDefault()
            add()
          }}
        >
          <Stack direction="row" gap="sm" alignItems="flex-end">
            <TextField label="Item name" value={name} onChange={e => setName(e.target.value)} />
            <Button type="submit" variant="primary">
              Add item
            </Button>
          </Stack>
        </form>
        {items === null ? (
          <Typography color="subdued">Loading…</Typography>
        ) : items.length === 0 ? (
          <EmptyState illustration="empty" title="Your pantry is empty" description="Add the items you have at home." />
        ) : (
          <>
            <List dividers>
              {items.map(item => (
                <ListItem
                  key={item.id}
                  primary={item.name}
                  secondary={item.useSoon ? 'Use soon' : undefined}
                  badge={
                    <Stack direction="row" gap="sm" alignItems="center">
                      <Checkbox
                        label={`Use soon: ${item.name}`}
                        checked={item.useSoon}
                        onChange={() => update(items.map(i => (i.id === item.id ? { ...i, useSoon: !i.useSoon } : i)))}
                      />
                      <IconButton
                        variant="naked"
                        iconName="trash"
                        aria-label={`Remove ${item.name}`}
                        onClick={() => update(items.filter(i => i.id !== item.id))}
                      />
                    </Stack>
                  }
                />
              ))}
            </List>
            <div>
              <Button variant="secondary" onClick={() => setConfirming(true)}>
                Clear pantry
              </Button>
            </div>
          </>
        )}
      </Stack>
      <Modal
        isOpen={confirming}
        onClose={() => setConfirming(false)}
        title="Clear the pantry?"
        actions={[
          { label: 'Cancel', onClick: () => setConfirming(false), variant: 'secondary' },
          {
            label: 'Clear',
            onClick: () => {
              update([])
              setConfirming(false)
            },
            variant: 'danger',
          },
        ]}
      >
        <Typography>This removes every item from the pantry.</Typography>
      </Modal>
    </Container>
  )
}
