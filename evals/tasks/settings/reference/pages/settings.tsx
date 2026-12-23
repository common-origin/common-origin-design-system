// Reference solution: proves the settings task's acceptance spec can pass. `node evals/run.mjs --reference`
import { useEffect, useState } from 'react'
import { Alert, Button, Checkbox, Container, Dropdown, NumberInput, Stack, TextField, Typography } from '@common-origin/design-system'
import { DIETS, loadSettings, saveSettings, type HouseholdSettings } from '../data/settings'

export default function Settings() {
  const [form, setForm] = useState<HouseholdSettings | null>(null)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    loadSettings().then(setForm)
  }, [])

  if (!form) return <Container><Typography color="subdued">Loading…</Typography></Container>

  const set = (change: Partial<HouseholdSettings>) => {
    setForm({ ...form, ...change })
    setSaved(false)
  }

  const save = async () => {
    if (!form.name.trim()) {
      setError('Enter a household name')
      return
    }
    setError('')
    await saveSettings(form)
    setSaved(true)
  }

  return (
    <Container>
      <form
        noValidate
        onSubmit={e => {
          e.preventDefault()
          void save()
        }}
      >
        <Stack direction="column" gap="lg">
          <Typography variant="h1">Household settings</Typography>
          <TextField label="Household name" required value={form.name} error={error || undefined} onChange={e => set({ name: e.target.value })} />
          <NumberInput label="People" min={1} max={12} value={form.people} onChange={value => set({ people: value === '' ? 1 : value })} />
          <fieldset>
            <legend>
              <Typography variant="label">Dietary needs</Typography>
            </legend>
            <Stack direction="column" gap="sm">
              {DIETS.map(diet => (
                <Checkbox
                  key={diet.value}
                  label={diet.label}
                  checked={form.diets.includes(diet.value)}
                  onChange={e => set({ diets: e.target.checked ? [...form.diets, diet.value] : form.diets.filter(d => d !== diet.value) })}
                />
              ))}
            </Stack>
          </fieldset>
          <NumberInput label="Weekly budget" min={0} step={1} value={form.weeklyBudget} onChange={value => set({ weeklyBudget: value === '' ? 0 : value })} />
          <Dropdown
            label="Week starts on"
            value={form.weekStartsOn}
            options={[
              { id: 'monday', label: 'Monday' },
              { id: 'sunday', label: 'Sunday' },
            ]}
            onChange={value => set({ weekStartsOn: value as HouseholdSettings['weekStartsOn'] })}
          />
          <div>
            <Button type="submit" variant="primary">
              Save settings
            </Button>
          </div>
          {saved && <Alert variant="success">Settings saved</Alert>}
        </Stack>
      </form>
    </Container>
  )
}
