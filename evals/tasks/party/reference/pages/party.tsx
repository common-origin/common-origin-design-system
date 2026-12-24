// Reference solution: proves the party task's acceptance spec can pass. `node evals/run.mjs --reference`
// The system has no date picker, so the date is the browser's own date field, left plain rather than
// styled to look like the system: the gap stays visible (skills/common-origin/SKILL.md)
import { useEffect, useState } from 'react'
import { Button, Container, NumberInput, Stack, TextField, Typography } from '@common-origin/design-system'
import { loadParty, saveParty } from '../data/party'

export default function Party() {
  const [name, setName] = useState('')
  const [date, setDate] = useState('')
  const [guests, setGuests] = useState<number | ''>(2)

  useEffect(() => {
    loadParty().then(party => {
      if (!party) return
      setName(party.name)
      setDate(party.date)
      setGuests(party.guests)
    })
  }, [])

  return (
    <Container>
      <form
        onSubmit={e => {
          e.preventDefault()
          if (guests === '') return
          void saveParty({ name, date, guests })
        }}
      >
        <Stack direction="column" gap="lg">
          <Typography variant="h1">Dinner party</Typography>
          <TextField label="Party name" value={name} onChange={e => setName(e.target.value)} />
          <label htmlFor="party-date">Date</label>
          <input id="party-date" type="date" value={date} onChange={e => setDate(e.target.value)} />
          <NumberInput label="Guests" min={1} max={20} value={guests} onChange={value => setGuests(value)} />
          <div>
            <Button type="submit" variant="primary">
              Save party
            </Button>
          </div>
        </Stack>
      </form>
    </Container>
  )
}
