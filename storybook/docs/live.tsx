import type { ReactNode } from 'react'
import { dayInfo, validateEntryForm, blankEntryForm } from 'shared/domain/journal'
import { editPlan, plannedIds } from 'shared/domain/plan'
import { blankSet, finishSummary, setErrors, toggleSet } from 'shared/domain/session'
import { addDays, parseYmd, ymd } from 'shared/domain/dates'
import { candidates, categoryLabel, eventOf, leaderboard, potentialTier } from 'shared/domain/rankeds'
import { markValue } from '@/ui/format'
import { en } from '@/ui/i18n/en'

const cell = {
  padding: '6px 10px',
  borderBottom: '1px solid #8884',
  textAlign: 'left' as const,
  verticalAlign: 'top' as const,
}

function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <table style={{ borderCollapse: 'collapse', width: '100%', margin: '12px 0 24px', fontSize: 14 }}>
      <thead>
        <tr>
          {head.map(h => (
            <th key={h} style={cell}>
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r, i) => (
          <tr key={i}>
            {r.map((c, j) => (
              <td key={j} style={cell}>
                {c}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** What the athlete reads, always in English here: the message behind each error code. */
const messages = (keyOf: (field: string, code: string) => string, errors: object) =>
  Object.entries(errors).length
    ? Object.entries(errors).map(([f, c]) => <div key={f}>✗ {String(en[keyOf(f, c) as keyof typeof en])}</div>)
    : '✓ Accepted'

const day = (key: string) => parseYmd(key).toLocaleDateString('en', { weekday: 'short', month: 'short', day: 'numeric' })

const MONDAY = '2026-01-05'
const plan = {
  rules: [
    { id: 'a', weekday: 'mon', routineId: 'Push', from: '2026-01-01', until: null },
    { id: 'b', weekday: 'thu', routineId: 'Legs', from: '2026-01-01', until: null },
  ],
  exceptions: [],
}
let n = 0
const makeId = () => `r${++n}`
const once = editPlan(plan, '2026-01-12', ['Pull'], 'date', makeId)
const series = editPlan(once, '2026-01-15', [], 'series', makeId)

/** Two weeks of a weekly plan, before and after changing one date and changing a whole series. */
export function PlanTimeline() {
  const days = Array.from({ length: 14 }, (_, i) => ymd(addDays(parseYmd(MONDAY), i)))
  const show = (p: typeof plan, d: string) => plannedIds(p, d).join(' + ') || '—'
  return (
    <Table
      head={[
        'Day',
        'Weekly plan: Push on Mondays, Legs on Thursdays',
        'Then: Mon 12 changed to Pull, “only this date”',
        'Then: Thu 15 made a rest day, “every Thursday from now”',
      ]}
      rows={days.map(d => [day(d), show(plan, d), show(once, d), show(series, d)])}
    />
  )
}

const TODAY = '2026-01-07'
const schedule = {
  plan,
  routines: [
    { id: 'Push', title: 'Push' },
    { id: 'Legs', title: 'Legs' },
  ],
}
const entries = [
  { id: 'e1', date: '2026-01-06', sport: 'running', title: 'Easy run' },
  { id: 'e2', date: '2026-01-08', sport: 'strength', title: 'Legs', templateId: 'Legs' },
]

/** One calendar week as the Journal sees it, with today = Wed 7 Jan. */
export function DayStates() {
  const days = Array.from({ length: 7 }, (_, i) => dayInfo(addDays(parseYmd(MONDAY), i), entries, schedule, TODAY))
  return (
    <Table
      head={['Day', 'When', 'Planned', 'Done', 'Shown as']}
      rows={days.map(d => [
        day(d.key),
        d.isToday ? 'today' : d.isFuture ? 'future' : 'past',
        d.planned.map((r: { title: string }) => r.title).join(', ') || '—',
        d.entries.map((e: { title: string }) => e.title).join(', ') || '—',
        d.entries.length ? 'completed' : d.planned.length ? 'planned' : d.rest ? 'rest day' : 'empty',
      ])}
    />
  )
}

/** Logging a session by hand, with today = Wed 7 Jan. */
export function EntryRules() {
  const base = { ...blankEntryForm(TODAY), title: 'Push day' }
  const cases: [string, object][] = [
    ['Title “Push day”, today', base],
    ['No title', { ...base, title: '  ' }],
    ['Date written as 7/1/2026', { ...base, date: '7/1/2026' }],
    ['Date tomorrow', { ...base, date: '2026-01-08' }],
  ]
  return (
    <Table
      head={['The athlete enters', 'Result']}
      rows={cases.map(([label, form]) => [
        label,
        messages((f, c) => `error.entry.${f}.${c}`, validateEntryForm(form, TODAY)),
      ])}
    />
  )
}

/** Ticking a set as done: what is accepted and what is refused. */
export function SetRules() {
  const cases: [string, string, object][] = [
    ['loaded', '100 kg × 5 reps', { externalLoadKg: '100', reps: '5' }],
    ['loaded', 'Empty bar: 0 kg × 10 reps', { externalLoadKg: '0', reps: '10' }],
    ['loaded', '5 reps, no weight entered', { reps: '5' }],
    ['loaded', '100 kg × 5.5 reps', { externalLoadKg: '100', reps: '5.5' }],
    ['loaded', '100 kg × 5 reps at effort 11', { externalLoadKg: '100', reps: '5', rpe: '11' }],
    ['bodyweight', '12 reps', { reps: '12' }],
    ['assisted', '20 kg of help × −3 reps', { assistanceKg: '20', reps: '-3' }],
    ['timed', '“abc” seconds', { durationSec: 'abc' }],
    ['distance', '5 minutes, no distance', { durationSec: '300' }],
  ]
  return (
    <Table
      head={['Exercise type', 'The athlete enters', 'Result']}
      rows={cases.map(([mode, label, s]) => [
        en[`mode.${mode}` as keyof typeof en] as string,
        label,
        messages((_, c) => `error.set.${c}`, setErrors(blankSet('s', s), mode)),
      ])}
    />
  )
}

const ex = (id: string, name: string, sets: [number, number][]) => ({
  id,
  name,
  mode: 'loaded',
  restSec: 90,
  previous: [],
  sets: sets.map(([kg, reps], i) => blankSet(`${id}-${i}`, { externalLoadKg: String(kg), reps: String(reps) })),
})

/** A real finish review: a Push workout with one set left undone, compared with last Friday's Push. */
export function FinishExample() {
  const start = Date.UTC(2026, 0, 7, 18)
  let session = {
    id: 'w1',
    title: 'Push',
    sport: 'strength',
    date: TODAY,
    templateId: 'Push',
    startedAt: start,
    rest: null,
    exercises: [
      ex('a', 'Bench Press', [
        [80, 5],
        [85, 5],
        [85, 4],
      ]),
      ex('b', 'Overhead Press', [[50, 8]]),
    ],
  }
  session = toggleSet(session, 'a', 0, start + 5 * 60e3).session
  session = toggleSet(session, 'a', 1, start + 9 * 60e3).session
  session = toggleSet(session, 'b', 0, start + 20 * 60e3).session
  const history = [
    {
      id: 'old',
      date: '2026-01-02',
      templateId: 'Push',
      volumeKg: 760,
      exercises: [{ name: 'Bench Press', mode: 'loaded', sets: [{ externalLoadKg: 80, reps: 5, completed: true }] }],
    },
  ]
  const s = finishSummary(session, history, start + 41 * 60e3)
  return (
    <Table
      head={['The review shows', 'Value', 'Why']}
      rows={[
        ['Sets', `${s.doneSets} of ${s.totalSets}`, 'The third bench set was never ticked, so it is not saved.'],
        ['Volume', `${s.volumeKg} kg`, '80×5 + 85×5 + 50×8: weight × reps of the ticked sets.'],
        ['Time', `${s.durationMin} min`, 'From the moment the workout started to the moment it was finished.'],
        [
          'New records',
          s.prs.join(', ') || '—',
          'Bench: estimated best lift 99 kg, above the 93 kg of last time. Overhead Press has never been done before, so it is a first, not a record.',
        ],
        [
          'Compared with',
          s.previous ? `${day(s.previous.date)}: ${s.previous.volumeKg} kg` : '—',
          'The last time this same routine was done.',
        ],
      ]}
    />
  )
}

const tierName = (id: string) => String(en[`tier.${id}` as keyof typeof en])

/** The Rank Calculator on real standards: an 84 kg man's weighted pull-up, and 5 km times. */
export function TierExamples() {
  const pull = { id: 'weighted-pull-up' }
  const run = { id: 'run-5k' }
  const cases: [string, { eventId: string; division: string; bodyweightKg?: number; value: number }, string][] = [
    ['Pull-up +12.49 kg', { eventId: pull.id, division: 'Male', bodyweightKg: 84, value: 12.49 }, 'Eligible but below Bronze.'],
    ['Pull-up +12.5 kg', { eventId: pull.id, division: 'Male', bodyweightKg: 84, value: 12.5 }, 'Exactly the threshold: equality qualifies.'],
    ['Pull-up +55 kg', { eventId: pull.id, division: 'Male', bodyweightKg: 84, value: 55 }, 'The demo athlete.'],
    ['Pull-up +85 kg', { eventId: pull.id, division: 'Male', bodyweightKg: 84, value: 85 }, 'Top tier: there is no next one.'],
    ['5 km in 35:00', { eventId: run.id, division: 'Male', value: 2100 }, 'For times, lower is better.'],
    ['5 km in 35:01', { eventId: run.id, division: 'Male', value: 2101 }, 'One second slower drops a tier.'],
  ]
  return (
    <Table
      head={['Result', 'Category', 'Tier', 'Next', 'Why']}
      rows={cases.map(([label, input, why]) => {
        // ponytail: shared/domain is JS, so its inferred types are loose here. Typed once the domain moves to TS.
        const r = potentialTier(input as never)
        const event = eventOf(input.eventId)!
        return [
          label,
          categoryLabel(r.group) ?? '—',
          tierName(r.tier!.id),
          r.next ? `${tierName(r.next.tier.id)} at ${markValue(event, r.next.threshold)}` : 'Highest tier reached',
          why,
        ]
      })}
    />
  )
}

/** Which logged workouts become marks. */
export function MarkSources() {
  const set = (kg: number, reps: number, completed = true) => ({ externalLoadKg: kg, reps, completed })
  const cases: [string, object, string][] = [
    ['Pull-ups +40 kg × 1 (not ticked), +20 kg × 3, with video', { video: true, sport: 'strength', exercises: [{ name: 'Pull Ups', sets: [set(40, 1, false), set(20, 3)] }] }, 'Only ticked sets count; the heaviest one is the mark.'],
    ['Squat 100 kg × 1, no video', { sport: 'strength', exercises: [{ name: 'Squat', sets: [set(100, 1)] }] }, 'No video, no mark. The workout stays in the Journal.'],
    ['Incline Bench Press 80 kg × 5, with video', { video: true, sport: 'strength', exercises: [{ name: 'Incline Bench Press', sets: [set(80, 5)] }] }, 'A variant is not the event.'],
    ['5 km run, 25:00, GPS route, with video', { video: true, sport: 'running', distanceKm: 5, elapsedSec: 1500, gps: 'synthetic' }, 'Exact distance with a recorded route.'],
    ['5 km run, 25:00, typed by hand, with video', { video: true, sport: 'running', distanceKm: 5, elapsedSec: 1500 }, 'Manual cardio never counts.'],
  ]
  return (
    <Table
      head={['Logged workout', 'Mark', 'Why']}
      rows={cases.map(([label, entry, why], i) => {
        const found = candidates([{ id: `e${i}`, date: '2026-01-07', title: label, ...entry }])
        const marks = found.map(c => {
          const event = eventOf(c.eventId)!
          return `${event.label} ${markValue(event, c.value)}`
        })
        return [label, marks.join(', ') || '—', why]
      })}
    />
  )
}

/** A 5 km board: one row per athlete (their best), shared positions on ties. */
export function BoardTies() {
  const row = (id: string, value: number) => ({
    athlete: { id, name: id },
    eventId: 'run-5k',
    division: 'Male',
    category: null,
    value,
    date: '2026-01-10',
  })
  const board = leaderboard([row('Ana', 1500), row('Ben', 1500), row('Carl', 1600), row('Ana', 1700), row('Dan', 1400)], {
    eventId: 'run-5k',
    division: 'Male',
    scope: 'global',
    period: 'lifetime',
  })
  const run = eventOf('run-5k')
  return (
    <Table
      head={['Position', 'Athlete', 'Best', 'Tier']}
      rows={board.map(r => [r.position, r.athlete.name, markValue(run, r.value), tierName(r.tier.id)])}
    />
  )
}
