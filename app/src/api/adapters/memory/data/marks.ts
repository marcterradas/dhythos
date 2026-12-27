import type { Competitor } from 'shared/types'
// The demo user's Rankeds settings (brief §7). Opted in as Male, 74.5 kg. Marks are derived from the Journal
// (domain/rankeds marksFrom), so there is no marks fixture.

export const competitor: Competitor | null = {
  division: 'Male',
  bodyweightKg: 74.5,
  region: { country: 'Spain', city: 'Barcelona' },
}
