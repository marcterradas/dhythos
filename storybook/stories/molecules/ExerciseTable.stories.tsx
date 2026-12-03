import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import ExerciseTable from '@/ui/components/molecules/ExerciseTable'

const meta = {
  component: ExerciseTable,
  parameters: {
    docs: {
      description: { component: 'Exercise / Sets / Reps [/ Kg] table, every row visible. Renders nothing when empty.' },
    },
  },
  args: {
    exercises: [
      { name: 'Bench press', sets: 4, reps: '6-8', weightKg: 85, pr: true },
      { name: 'Pull-up', sets: 3, reps: 10 },
      { name: 'Overhead press', sets: 3, reps: 8, weightKg: 50 },
    ],
  },
} satisfies Meta<typeof ExerciseTable>
export default meta
type Story = StoryObj<typeof meta>

export const Plan: Story = {}
export const LoggedWithLoad: Story = { args: { kg: true } }
