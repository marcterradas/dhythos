import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import JournalEntry from '@/ui/components/molecules/JournalEntry'

const meta = {
  component: JournalEntry,
  parameters: {
    docs: {
      description: {
        component:
          'One logged session, same anatomy as a feed post: who/what → numbers → private note. A timeline item, not a card. Tap opens the workout detail.',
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
    },
  },
} satisfies Meta<typeof JournalEntry>
export default meta
type Story = StoryObj<typeof meta>

export const Strength: Story = {}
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
