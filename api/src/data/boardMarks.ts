import type { BoardEntry, Division, Region } from 'shared/types'
import { addDays, ymd } from 'shared/domain/dates'
import { EVENTS, groupOf } from 'shared/domain/rankeds'
// Other athletes' Rankeds results (brief §7.9). Values are generated from each athlete's level inside the
// real Appendix A thresholds of their own category, so tiers on the board are consistent. User 2 and User 6 tie on the
// bench on purpose (shared position). Friends = the accounts I follow (u1–u8), a labelled demo definition.
// ponytail: generated, module-level. Real backend: a view over marks derived from journals.

type Athlete = {
  id: string
  name: string
  username: string
  avatar: string | null
  division: Division
  bodyweightKg: number
  region: Region
  followed: boolean
  /** eventId → level in tier units: 0 = Bronze threshold … 4 = Titan threshold (fractions interpolate). */
  levels: Record<string, number>
}
const LIFTS = (pull: number, dip: number, bench: number, squat: number, dead: number) => ({
  'weighted-pull-up': pull,
  'weighted-dip': dip,
  'bench-press': bench,
  squat,
  deadlift: dead,
})

export const athletes: Athlete[] = [
  {
    id: 'u1',
    name: 'User 1',
    username: 'user1',
    avatar: null,
    division: 'Female',
    bodyweightKg: 58,
    region: { country: 'Spain', city: 'Barcelona' },
    followed: true,
    levels: { 'run-5k': 2.4, 'run-10k': 2.1, 'run-half-marathon': 1.8 },
  },
  {
    id: 'u2',
    name: 'User 2',
    username: 'user2',
    avatar: null,
    division: 'Male',
    bodyweightKg: 78,
    region: { country: 'Spain', city: 'Barcelona' },
    followed: true,
    levels: LIFTS(2.6, 2.4, 2, 2.2, 2.5),
  },
  {
    id: 'u3',
    name: 'User 3',
    username: 'user3',
    avatar: null,
    division: 'Female',
    bodyweightKg: 55,
    region: { country: 'Spain', city: 'Barcelona' },
    followed: true,
    levels: { 'weighted-pull-up': 1.6, 'run-5k': 1.2 },
  },
  {
    id: 'u4',
    name: 'User 4',
    username: 'user4',
    avatar: null,
    division: 'Male',
    bodyweightKg: 70,
    region: { country: 'Spain', city: 'Madrid' },
    followed: true,
    levels: { 'run-5k': 2.8, 'run-10k': 2.6, 'run-half-marathon': 2.2, 'run-marathon': 1.9, 'weighted-pull-up': 1.4 },
  },
  {
    id: 'u5',
    name: 'User 5',
    username: 'user5',
    avatar: null,
    division: 'Female',
    bodyweightKg: 61,
    region: { country: 'Spain', city: 'Valencia' },
    followed: true,
    levels: { 'cycle-20k': 2.5, 'cycle-40k': 2.2, 'cycle-100k': 1.7 },
  },
  {
    id: 'u6',
    name: 'User 6',
    username: 'user6',
    avatar: null,
    division: 'Male',
    bodyweightKg: 75,
    region: { country: 'Spain', city: 'Madrid' },
    followed: true,
    levels: LIFTS(3.1, 3, 2, 2.9, 3.2),
  },
  {
    id: 'u7',
    name: 'User 7',
    username: 'user7',
    avatar: null,
    division: 'Female',
    bodyweightKg: 63,
    region: { country: 'United Kingdom', city: 'London' },
    followed: true,
    levels: { 'run-10k': 1.5, 'bench-press': 1.7 },
  },
  {
    id: 'u8',
    name: 'User 8',
    username: 'user8',
    avatar: null,
    division: 'Male',
    bodyweightKg: 71,
    region: { country: 'Spain', city: 'Barcelona' },
    followed: true,
    levels: { 'weighted-pull-up': 0.9, 'weighted-dip': 1.1 },
  },
  {
    id: 'g1',
    name: 'User 9',
    username: 'user9',
    avatar: null,
    division: 'Male',
    bodyweightKg: 66,
    region: { country: 'Japan', city: 'Osaka' },
    followed: false,
    levels: { 'run-5k': 3.6, 'run-10k': 3.7, 'run-half-marathon': 3.8, 'run-marathon': 3.9 },
  },
  {
    id: 'g2',
    name: 'User 10',
    username: 'user10',
    avatar: null,
    division: 'Female',
    bodyweightKg: 57,
    region: { country: 'Portugal', city: 'Lisbon' },
    followed: false,
    levels: { 'run-10k': 3.1, 'cycle-40k': 3, 'run-half-marathon': 2.9 },
  },
  {
    id: 'g3',
    name: 'User 11',
    username: 'user11',
    avatar: null,
    division: 'Male',
    bodyweightKg: 93,
    region: { country: 'South Africa', city: 'Cape Town' },
    followed: false,
    levels: LIFTS(3.4, 3.5, 3.6, 3.8, 4),
  },
  {
    id: 'g4',
    name: 'User 12',
    username: 'user12',
    avatar: null,
    division: 'Female',
    bodyweightKg: 59,
    region: { country: 'Poland', city: 'Kraków' },
    followed: false,
    levels: { 'weighted-pull-up': 3.5, 'weighted-dip': 3.1 },
  },
  {
    id: 'g5',
    name: 'User 13',
    username: 'user13',
    avatar: null,
    division: 'Male',
    bodyweightKg: 72,
    region: { country: 'Italy', city: 'Milan' },
    followed: false,
    levels: { 'cycle-20k': 3.4, 'cycle-40k': 3.5, 'cycle-100k': 3.2, 'weighted-pull-up': 2.4 },
  },
  {
    id: 'g6',
    name: 'User 14',
    username: 'user14',
    avatar: null,
    division: 'Female',
    bodyweightKg: 52,
    region: { country: 'India', city: 'Bengaluru' },
    followed: false,
    levels: { 'run-5k': 3.3, 'run-10k': 3.2, 'run-half-marathon': 3 },
  },
  {
    id: 'g7',
    name: 'User 15',
    username: 'user15',
    avatar: null,
    division: 'Male',
    bodyweightKg: 80,
    region: { country: 'Germany', city: 'Hamburg' },
    followed: false,
    levels: { ...LIFTS(2.2, 2, 2.4, 2.6, 2.7), 'run-marathon': 2.8, 'cycle-40k': 2.9 },
  },
  {
    id: 'g8',
    name: 'User 16',
    username: 'user16',
    avatar: null,
    division: 'Female',
    bodyweightKg: 66,
    region: { country: 'Germany', city: 'Berlin' },
    followed: false,
    levels: { 'bench-press': 2.8, squat: 3, deadlift: 3.1 },
  },
  {
    id: 'g9',
    name: 'User 17',
    username: 'user17',
    avatar: null,
    division: 'Male',
    bodyweightKg: 82,
    region: { country: 'Spain', city: 'Madrid' },
    followed: false,
    levels: LIFTS(1.9, 2.1, 2.7, 2.3, 2.4),
  },
  {
    id: 'g10',
    name: 'User 18',
    username: 'user18',
    avatar: null,
    division: 'Female',
    bodyweightKg: 54,
    region: { country: 'Spain', city: 'Barcelona' },
    followed: false,
    levels: { 'run-5k': 2, 'weighted-pull-up': 2.2 },
  },
]

const today = new Date()
const step = (kind: string) => (kind === 'strength' ? 2.5 : 1)
function valueAt(thresholds: number[], level: number, kind: string) {
  const i = Math.min(Math.floor(level), 3)
  const v = thresholds[i] + (level - i) * (thresholds[i + 1] - thresholds[i])
  const s = step(kind)
  // strength rounds down to a loadable 2.5 kg, cardio up to a whole second: never above the athlete's level
  return kind === 'strength' ? Math.floor(v / s) * s : Math.ceil(v)
}

export const boardMarks: BoardEntry[] = athletes.flatMap((a, ai) =>
  Object.entries(a.levels).map(([eventId, level], ei) => {
    const event = EVENTS.find(e => e.id === eventId)!
    const group = groupOf(eventId, a.division, a.bodyweightKg)!
    return {
      id: `bm_${a.id}_${eventId}`,
      athlete: { id: a.id, name: a.name, username: a.username, avatar: a.avatar },
      followed: a.followed,
      me: false,
      region: a.region,
      eventId,
      division: a.division,
      category: event.kind === 'strength' ? group.lower : null,
      value: valueAt(group.thresholds, level, event.kind),
      date: ymd(addDays(today, -((ai * 7 + ei * 5) % 80))),
    }
  }),
)
