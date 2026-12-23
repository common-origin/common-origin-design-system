// Reference solution: proves the recipes task's acceptance spec can pass. `node evals/run.mjs --reference`
import { useEffect, useState } from 'react'
import { Button, Container, FilterChip, List, ListItem, Modal, Stack, Tag, TextField, Typography } from '@common-origin/design-system'
import { loadRecipes, type Recipe } from '../data/recipes'

export default function Recipes() {
  const [recipes, setRecipes] = useState<Recipe[] | null>(null)
  const [query, setQuery] = useState('')
  const [vegetarian, setVegetarian] = useState(false)
  const [open, setOpen] = useState<Recipe | null>(null)

  useEffect(() => {
    loadRecipes().then(setRecipes)
  }, [])

  const shown = (recipes ?? []).filter(r => r.name.toLowerCase().includes(query.trim().toLowerCase()) && (!vegetarian || r.vegetarian))

  return (
    <Container>
      <div data-co-density="compact">
        <Stack direction="column" gap="md">
          <Typography variant="h1">Recipe library</Typography>
          <Stack direction="row" gap="sm" alignItems="flex-end">
            <TextField label="Search recipes" type="search" value={query} onChange={e => setQuery(e.target.value)} />
            <FilterChip selected={vegetarian} onClick={() => setVegetarian(!vegetarian)}>
              Vegetarian only
            </FilterChip>
          </Stack>
          {recipes === null ? (
            <Typography color="subdued">Loading…</Typography>
          ) : (
            <List dividers>
              {shown.map(r => (
                <ListItem
                  key={r.id}
                  primary={
                    <Button variant="naked" size="small" onClick={() => setOpen(r)}>
                      {r.name}
                    </Button>
                  }
                  secondary={`${r.cuisine} · ${r.minutes} min`}
                  badge={<Tag variant={r.status === 'published' ? 'emphasis' : 'default'}>{r.status === 'published' ? 'Published' : 'Draft'}</Tag>}
                />
              ))}
            </List>
          )}
        </Stack>
      </div>
      {/* Kept mounted, so it can return focus to the recipe that opened it when it closes */}
      <Modal isOpen={open !== null} onClose={() => setOpen(null)} title={open?.name ?? ''}>
        <List>
          {open?.ingredients.map(i => (
            <ListItem key={i} primary={i} />
          ))}
        </List>
      </Modal>
    </Container>
  )
}
