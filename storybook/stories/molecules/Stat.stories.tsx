import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import Stat from '@/ui/components/molecules/Stat'

const meta = {
  component: Stat,
  parameters: { docs: { description: { component: 'Big number + caption.' } } },
  args: { value: 128, label: 'Workouts' },
} satisfies Meta<typeof Stat>
export default meta
type Story = StoryObj<typeof meta>

export const Centered: Story = {}
export const Start: Story = { args: { align: 'start' } }
