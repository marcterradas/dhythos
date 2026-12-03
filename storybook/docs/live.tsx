import type { ReactNode } from 'react'
import { dayInfo, validateEntryForm, blankEntryForm } from 'shared/domain/journal'
import { editPlan, plannedIds } from 'shared/domain/plan'
import { blankSet, finishSummary, setErrors, toggleSet } from 'shared/domain/session'
import { addDays, parseYmd, ymd } from 'shared/domain/dates'
import { t, type Key } from '@/ui/i18n'

const cell = {
  padding: '6px 10px',
  borderBottom: '1px solid #8884',
  textAlign: 'left' as const,
  verticalAlign: 'top' as const,
}
const mono = { fontFamily: 'ui-monospace, Menlo, monospace', fontSize: 13 }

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
              <td key={j} style={{ ...cell, ...(j === 0 ? mono : {}) }}>
                {c}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

const code = (v: unknown) => <code style={mono}>{typeof v === 'string' ? v : JSON.stringify(v)}</code>
const msg = (prefix: string, errors: object) =>
  Object.entries(errors).length
    ? Object.entries(errors).map(([f, c]) => (
        <div key={f}>
          {code(`${f}: '${c}'`)} → {t(`${prefix}${prefix.endsWith('.') ? '' : `.${f}.`}${c}` as Key)}
        </div>
      ))
    : '✓ valid'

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

/** Two weeks of the plan before and after a single-date edit and a series edit (domain/plan). */
export function PlanTimeline() {
  const days = Array.from({ length: 14 }, (_, i) => ymd(addDays(parseYmd(MONDAY), i)))
  const show = (p: typeof plan, d: string) => plannedIds(p, d).join(' + ') || '—'
  return (
    <Table
      head={[
        'Date',
        'Rules: Mon Push, Thu Legs',
        '+ “Only this date” Mon 12 → Pull',
        '+ “Every Thursday” from Thu 15 → rest',
      ]}
      rows={days.map(d => [
        `${d} ${parseYmd(d).toLocaleDateString('en', { weekday: 'short' })}`,
        show(plan, d),
        show(once, d),
        show(series, d),
      ])}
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

/** One week of `dayInfo` with today = Wed 7 Jan (domain/journal). */
export function DayStates() {
  const days = Array.from({ length: 7 }, (_, i) => dayInfo(addDays(parseYmd(MONDAY), i), entries, schedule, TODAY))
  return (
    <Table
      head={['Day', 'isToday / isFuture', 'planned', 'entries (done)', 'rest']}
      rows={days.map(d => [
        d.key,
        `${d.isToday} / ${d.isFuture}`,
        d.planned.map((r: { title: string }) => r.title).join(', ') || '—',
        d.entries.map((e: { title: string }) => e.title).join(', ') || '—',
        String(d.rest),
      ])}
    />
  )
}

/** `validateEntryForm` on sample forms, with today = 2026-01-07 (domain/journal). */
export function EntryRules() {
  const base = { ...blankEntryForm(TODAY), title: 'Push day' }
  const cases: [string, object][] = [
    ['valid form', base],
    ['empty title', { ...base, title: '  ' }],
    ['date "7/1/2026"', { ...base, date: '7/1/2026' }],
    ['date tomorrow', { ...base, date: '2026-01-08' }],
  ]
  return (
    <Table
      head={['Input', 'Errors (code → message in the active language)']}
      rows={cases.map(([label, form]) => [label, msg('error.entry', validateEntryForm(form, TODAY))])}
    />
  )
}

/** `setErrors(set, mode)`: what blocks ✓ on a set (domain/session). */
export function SetRules() {
  const cases: [string, string, object][] = [
    ['loaded', '100 kg × 5', { externalLoadKg: '100', reps: '5' }],
    ['loaded', 'empty bar: 0 kg × 10', { externalLoadKg: '0', reps: '10' }],
    ['loaded', 'reps only', { reps: '5' }],
    ['loaded', '100 × 5.5', { externalLoadKg: '100', reps: '5.5' }],
    ['loaded', 'RPE 11', { externalLoadKg: '100', reps: '5', rpe: '11' }],
    ['bodyweight', '12 reps', { reps: '12' }],
    ['assisted', '−20 kg × -3', { assistanceKg: '20', reps: '-3' }],
    ['timed', '"abc" seconds', { durationSec: 'abc' }],
    ['distance', 'no metres', { durationSec: '300' }],
  ]
  return (
    <Table
      head={['Mode', 'Set', 'Errors (code → message in the active language)']}
      rows={cases.map(([mode, label, s]) => [mode, label, msg('error.set.', setErrors(blankSet('s', s), mode))])}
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

/** A session run through `toggleSet` and `finishSummary`, against one earlier bench session (domain/session). */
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
      head={['Field', 'Value', 'Why']}
      rows={[
        ['doneSets / totalSets', `${s.doneSets} / ${s.totalSets}`, 'Bench set 3 was never ticked: it is not saved.'],
        ['volumeKg', s.volumeKg, '80×5 + 85×5 + 50×8 (completed, loaded sets only)'],
        ['durationMin', s.durationMin, 'From startedAt to now, both timestamps.'],
        ['prs', code(s.prs), 'Bench est. 1RM 99.2 > 93.3 before. Overhead Press has no history: first, never a PR.'],
        ['previous', code(s.previous), 'Last earlier session of the same template (templateId Push).'],
        ['rest', code(session.rest), 'The last ✓ started that exercise’s 90 s rest timer as a timestamp.'],
      ]}
    />
  )
}
