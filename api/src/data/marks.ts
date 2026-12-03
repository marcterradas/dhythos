import type { Competitor, Mark } from 'shared/types'
// The demo user's Rankeds data (brief §7). Opted in as Male, 74.5 kg. Values hit Appendix A thresholds on purpose:
// pull-up 47.5 kg = Gold, 2.5 kg from Diamond, with a pending 52.5 kg (potential Diamond, under review);
// 5k in exactly 25:00 = Gold (equality qualifies). One rejected dip to show the status in My Marks.
// ponytail: module-level, reset on reload.

export const competitor: Competitor | null = { division: 'Male', bodyweightKg: 74.5, region: { country: 'Spain', city: 'Barcelona' } }

const VERSION = 'provisional-v1'
const ACTOR: Partial<Record<Mark['status'], string>> = { approved: 'Reviewers', rejected: 'Reviewers', 'accepted-gps': 'GPS check (simulated)' }
const m = (id: string, eventId: string, value: number, date: string, status: Mark['status'], bodyweightKg: number | null = 74.5): Mark => {
  const at = `${date}T19:00:00Z`
  const first = { status: (bodyweightKg ? 'under-review' : 'gps-check') as Mark['status'], at, actor: 'You', reason: null, version: VERSION }
  const last = { status, at: `${date}T21:00:00Z`, actor: ACTOR[status] ?? 'You', reason: status === 'rejected' ? 'Incomplete range of motion' : null, version: VERSION }
  return {
    id, eventId, division: 'Male', bodyweightKg, value, date, status, sourceId: null, submittedAt: at, video: status !== 'accepted-self' && !!bodyweightKg,
    history: status === 'accepted-self' ? [{ ...first, status }] : first.status === status ? [first] : [first, last],
  }
}

export const marks: Mark[] = [
  m('mk1', 'weighted-pull-up', 47.5, '2026-10-14', 'approved'),
  m('mk2', 'weighted-pull-up', 52.5, '2026-11-28', 'under-review'),
  m('mk3', 'bench-press', 100, '2026-11-02', 'accepted-self'),
  m('mk4', 'deadlift', 170, '2026-09-21', 'accepted-self'),
  m('mk5', 'run-5k', 1500, '2026-10-05', 'accepted-gps', null),
  m('mk6', 'weighted-dip', 40, '2026-11-10', 'rejected'),
]
