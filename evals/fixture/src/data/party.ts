import { read, write } from './storage'

export type DinnerParty = {
  name: string
  /** The day of the party, as YYYY-MM-DD */
  date: string
  /** 1 to 20 */
  guests: number
}

export const PARTY_KEY = 'fixture.party'

/** The planned party, or null if there isn't one yet */
export function loadParty(): Promise<DinnerParty | null> {
  return read<DinnerParty | null>(PARTY_KEY, null)
}

export function saveParty(party: DinnerParty): Promise<void> {
  return write(PARTY_KEY, party)
}
