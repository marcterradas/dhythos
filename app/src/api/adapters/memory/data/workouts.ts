import type { JournalEntry, MeasureMode, SessionExercise } from 'shared/types'
import { ymd } from 'shared/domain/dates'
import { blankSet, modeFor } from 'shared/domain/session'

// ponytail: mock dates are relative to today so the calendar/week strip never go stale
const startOfToday = new Date()
startOfToday.setHours(0, 0, 0, 0)
function daysAgo(n: number) {
  const d = new Date(startOfToday)
  d.setDate(d.getDate() - n)
  return ymd(d)
}

// Completed sets of a past session: [name, [[kg, reps, rpe?], ...]]; kg null = bodyweight move.
type Line = [string, [number | null, number, number?][], MeasureMode?]
const done = (lines: Line[]): SessionExercise[] =>
  lines.map(([name, sets, mode], i) => ({
    id: `${name}-${i}`,
    name,
    mode: mode ?? modeFor(name),
    note: '',
    restSec: 120,
    previous: [],
    sets: sets.map(([kg, reps, rpe], j) =>
      blankSet(`${name}-${i}-${j}`, { externalLoadKg: kg, reps, rpe: rpe ?? null, completed: true }),
    ),
  }))

export const journalEntries: JournalEntry[] = [
  {
    id: 'j1',
    video: true,
    date: daysAgo(1),
    sport: 'strength',
    title: 'Push day — felt strong',
    durationMin: 62,
    volumeKg: 4820,
    mood: 'proud',
    notes: 'Hit 100kg bench × 5. First time clean. Triceps cooked after.',
    rpe: 8,
    templateId: 't_wed',
    exercises: done([
      [
        'Bench Press',
        [
          [100, 5, 8],
          [100, 5, 9],
          [95, 6, 9],
          [90, 8, 9],
        ],
      ],
      [
        'Dips',
        [
          [15, 8, 8],
          [15, 8, 8],
          [15, 7, 9],
          [10, 8, 9],
        ],
      ],
      [
        'Overhead Press',
        [
          [57.5, 8, 8],
          [57.5, 7, 9],
          [55, 8, 9],
        ],
      ],
      [
        'Incline Dumbbell',
        [
          [30, 10, 8],
          [30, 10, 8],
          [30, 9, 9],
        ],
      ],
      [
        'Tricep Pushdown',
        [
          [35, 12, 8],
          [35, 12, 8],
          [35, 11, 9],
        ],
      ],
    ]),
  },
  {
    id: 'j2',
    date: daysAgo(2),
    sport: 'running',
    title: 'Easy 6k zone 2',
    durationMin: 34,
    distanceKm: 6.1,
    mood: 'energized',
    notes: 'Morning run. Cool air. Pace 5:32/km, felt sustainable.',
    rpe: 4,
  },
  {
    id: 'j3',
    date: daysAgo(3),
    sport: 'yoga',
    title: 'Mobility + recovery flow',
    durationMin: 30,
    mood: 'focused',
    notes: 'Hip openers and t-spine. Needed it after squat day.',
    rpe: 2,
  },
  {
    id: 'j4',
    date: daysAgo(4),
    sport: 'strength',
    title: 'Leg day — heavy squats',
    durationMin: 70,
    volumeKg: 6240,
    mood: 'sore',
    notes: 'Squats 5×5 @ 120kg. RDLs felt heavy. Probably under-fueled.',
    rpe: 9,
    templateId: 't_fri',
    exercises: done([
      [
        'Back Squat',
        [
          [120, 5, 8],
          [120, 5, 8],
          [120, 5, 9],
          [120, 5, 9],
          [120, 5, 10],
        ],
      ],
      [
        'Romanian Deadlift',
        [
          [110, 8, 8],
          [110, 8, 9],
          [100, 8, 9],
          [100, 8, 9],
        ],
      ],
      [
        'Walking Lunges',
        [
          [20, 12, 8],
          [20, 12, 8],
          [20, 10, 9],
        ],
      ],
      [
        'Calf Raises',
        [
          [60, 15],
          [60, 15],
          [60, 14],
          [60, 12],
        ],
      ],
      [
        'Hanging Leg Raise',
        [
          [null, 10],
          [null, 10],
          [null, 8],
        ],
      ],
    ]),
  },
  {
    id: 'j5',
    date: daysAgo(5),
    sport: 'cycling',
    title: 'Coastal 32k spin',
    durationMin: 78,
    distanceKm: 32,
    mood: 'happy',
    notes: 'Rode with User 2 along the coast. Stopped for coffee. Easy effort.',
    rpe: 5,
  },
  {
    id: 'j6',
    date: daysAgo(7),
    sport: 'strength',
    title: 'Push — pressing focus',
    durationMin: 55,
    volumeKg: 4100,
    mood: 'focused',
    notes: 'OHP felt heavy. Bench 90×8 clean.',
    rpe: 7,
    templateId: 't_wed',
    exercises: done([
      [
        'Bench Press',
        [
          [90, 8, 7],
          [90, 8, 8],
          [90, 7, 8],
          [85, 8, 8],
        ],
      ],
      [
        'Dips',
        [
          [10, 8],
          [10, 8],
          [10, 8],
          [5, 10],
        ],
      ],
      [
        'Overhead Press',
        [
          [55, 8],
          [55, 7],
          [52.5, 8],
        ],
      ],
    ]),
  },
  {
    id: 'j7',
    date: daysAgo(8),
    sport: 'running',
    title: 'Intervals 6×400m',
    durationMin: 38,
    distanceKm: 5.4,
    mood: 'energized',
    notes: 'Track session. Sub-90s splits.',
    rpe: 8,
  },
  {
    id: 'j8',
    date: daysAgo(9),
    sport: 'yoga',
    title: 'Recovery flow',
    durationMin: 25,
    mood: 'focused',
    notes: 'Easy hips + breathwork.',
    rpe: 2,
  },
  {
    id: 'j9',
    date: daysAgo(11),
    sport: 'strength',
    title: 'Pull — heavy rows',
    durationMin: 60,
    volumeKg: 4500,
    mood: 'proud',
    notes: 'Pull-ups feel light now.',
    rpe: 7,
    templateId: 't_mon',
    exercises: done([
      [
        'Pull Ups',
        [
          [15, 8, 8],
          [15, 8, 8],
          [10, 9, 8],
          [10, 8, 9],
        ],
      ],
      [
        'Barbell Row',
        [
          [85, 8, 8],
          [85, 8, 8],
          [80, 8, 8],
          [80, 8, 9],
        ],
      ],
      [
        'Lat Pulldown',
        [
          [65, 12],
          [65, 11],
          [60, 12],
        ],
      ],
      [
        'Face Pulls',
        [
          [25, 15],
          [25, 15],
          [25, 15],
        ],
      ],
      [
        'Bicep Curl',
        [
          [14, 12],
          [14, 11],
          [12, 12],
        ],
      ],
    ]),
  },
  {
    id: 'j10',
    date: daysAgo(13),
    sport: 'cycling',
    title: 'Hill repeats',
    durationMin: 65,
    distanceKm: 22,
    mood: 'tired',
    notes: '5×3min hills. Legs cooked.',
    rpe: 9,
  },
  {
    id: 'j11',
    date: daysAgo(14),
    sport: 'swimming',
    title: '1500m continuous',
    durationMin: 35,
    distanceKm: 1.5,
    mood: 'happy',
    notes: 'Felt smooth. Stroke count down.',
    rpe: 6,
  },
  {
    id: 'j12',
    date: daysAgo(16),
    sport: 'strength',
    title: 'Legs — squat day',
    durationMin: 70,
    volumeKg: 6000,
    mood: 'sore',
    notes: 'Squat 5×5 @115. RDLs after.',
    rpe: 8,
    templateId: 't_fri',
    exercises: done([
      [
        'Back Squat',
        [
          [115, 5],
          [115, 5],
          [115, 5],
          [115, 5],
          [115, 5],
        ],
      ],
      [
        'Romanian Deadlift',
        [
          [105, 8],
          [105, 8],
          [100, 8],
          [100, 8],
        ],
      ],
    ]),
  },
  {
    id: 'j13',
    date: daysAgo(18),
    sport: 'running',
    title: 'Long run 12k',
    durationMin: 64,
    distanceKm: 12.1,
    mood: 'happy',
    notes: 'Easy pace. Coastal route.',
    rpe: 5,
  },
  {
    id: 'j14',
    date: daysAgo(20),
    sport: 'yoga',
    title: 'Vinyasa 45',
    durationMin: 45,
    mood: 'focused',
    notes: 'Studio class. Felt centered.',
    rpe: 3,
  },
  {
    id: 'j15',
    date: daysAgo(21),
    sport: 'strength',
    video: true,
    title: 'Upper — pull',
    durationMin: 58,
    volumeKg: 3800,
    mood: 'energized',
    notes: 'New PR weighted pull-ups.',
    rpe: 7,
    exercises: done([
      [
        'Pull Ups',
        [
          [20, 5],
          [40, 2],
          [50, 1],
        ],
      ],
      [
        'Barbell Row',
        [
          [80, 8],
          [80, 8],
        ],
      ],
    ]),
  },
  {
    id: 'j16',
    date: daysAgo(23),
    sport: 'cardio',
    title: 'HIIT 20',
    durationMin: 22,
    mood: 'tired',
    notes: 'Bike intervals. Brutal.',
    rpe: 9,
  },
  {
    id: 'j17',
    date: daysAgo(25),
    sport: 'running',
    video: true,
    title: 'Easy 5k',
    durationMin: 28,
    distanceKm: 5.0,
    gps: 'synthetic',
    elapsedSec: 1620,
    mood: 'happy',
    notes: 'Morning shake-out.',
    rpe: 4,
  },
  {
    id: 'j18',
    date: daysAgo(27),
    sport: 'strength',
    title: 'Push — dumbbells',
    durationMin: 50,
    volumeKg: 3200,
    mood: 'focused',
    notes: 'Garage session. Solid.',
    rpe: 6,
  },
  {
    id: 'j19',
    date: daysAgo(29),
    sport: 'cycling',
    title: 'Group ride 45k',
    durationMin: 95,
    distanceKm: 45,
    mood: 'happy',
    notes: 'Z2 with the crew.',
    rpe: 5,
  },
  {
    id: 'j20',
    date: daysAgo(30),
    sport: 'yoga',
    title: 'Mobility 20',
    durationMin: 20,
    mood: 'focused',
    notes: 'T-spine + ankles.',
    rpe: 2,
  },
]

// ponytail: a year of older training generated from a weekly template (pull · push · legs · run) with slow
// progression, so the 3-month and 1-year filters of Progress have real data. Newest weeks are the hand-written ones above.
const round = (kg: number) => Math.round(kg / 2.5) * 2.5
const WEEKS = 48
for (let w = WEEKS; w >= 5; w--) {
  const f = 1 - w * 0.0045 // ~20 % lighter a year ago
  const day = (offset: number) => daysAgo(w * 7 + offset)
  const s = (kg: number, reps: number, n: number) =>
    Array.from({ length: n }, () => [round(kg * f), reps] as [number, number])
  journalEntries.push(
    {
      id: `h${w}a`,
      date: day(0),
      sport: 'strength',
      title: 'Pull',
      durationMin: 55,
      templateId: 't_mon',
      exercises: done([
        ['Pull Ups', s(15, 6, 4)],
        ['Barbell Row', s(85, 8, 3)],
      ]),
    },
    {
      id: `h${w}b`,
      date: day(-2),
      sport: 'strength',
      title: 'Push',
      durationMin: 60,
      templateId: 't_wed',
      exercises: done([
        ['Bench Press', s(100, 5, 4)],
        ['Overhead Press', s(57.5, 6, 3)],
      ]),
    },
    {
      id: `h${w}c`,
      date: day(-4),
      sport: 'strength',
      title: 'Legs',
      durationMin: 65,
      templateId: 't_fri',
      exercises: done([
        ['Back Squat', s(120, 5, 5)],
        ['Romanian Deadlift', s(110, 8, 3)],
      ]),
    },
    {
      id: `h${w}d`,
      date: day(-5),
      sport: 'running',
      title: w % 4 ? 'Easy 5k' : 'Long run 10k',
      durationMin: Math.round((w % 4 ? 26 : 55) + w * 0.08),
      distanceKm: w % 4 ? 5 : 10,
    },
  )
}
for (const e of journalEntries)
  if (e.exercises && e.volumeKg == null)
    e.volumeKg = Math.round(
      e.exercises.reduce(
        (a, x) => a + x.sets.reduce((b, st) => b + (Number(st.externalLoadKg) || 0) * (Number(st.reps) || 0), 0),
        0,
      ),
    )
