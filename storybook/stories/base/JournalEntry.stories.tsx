import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import JournalEntry from '@/ui/components/base/JournalEntry'
import type { MeasureMode, SessionSet } from 'shared/types'

const set = (type: SessionSet['type'], reps: number, externalLoadKg: number | null = null): SessionSet => ({
  id: `${type}${reps}${externalLoadKg}`,
  type,
  reps,
  externalLoadKg,
  assistanceKg: null,
  rpe: null,
  durationSec: null,
  distanceKm: null,
  target: null,
  completed: true,
  completedAt: null,
  note: '',
})
const exercise = (name: string, mode: MeasureMode, sets: SessionSet[]) => ({
  id: name,
  name,
  mode,
  note: '',
  restSec: 90,
  previous: [],
  sets,
})

const meta = {
  component: JournalEntry,
  parameters: {
    docs: {
      description: {
        component:
          'One logged session: title + meta line, a table with one row per exercise (Exercise · Sets · Reps · Kg · Rest; long names wrap to two lines) and an "Open workout" button to the detail (hidden when `readOnly`). A timeline item, not a card.',
      },
    },
  },
  args: {
    entry: {
      id: 'e1',
      date: '2026-12-01',
      sport: 'strength',
      title: 'Push day',
      durationMin: 62,
      volumeKg: 8450,
      rpe: 8,
      mood: 'energized',
      notes: 'Bench felt light, add 2.5 kg next week.',
      exercises: [
        exercise('Bench Press', 'loaded', [set('warmup', 10, 40), set('working', 8, 80), set('working', 6, 85)]),
        exercise('Dips', 'bodyweight', [set('working', 12), set('working', 10)]),
      ],
    },
  },
} satisfies Meta<typeof JournalEntry>
export default meta
type Story = StoryObj<typeof meta>

export const Strength: Story = {}
export const ReadOnly: Story = { args: { readOnly: true } }
export const Run: Story = {
  args: {
    last: true,
    entry: {
      id: 'e2',
      date: '2026-11-29',
      sport: 'running',
      title: 'Easy 10K',
      durationMin: 54,
      distanceKm: 10,
      source: 'manual',
    },
  },
}
