import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import Button from '@/ui/components/atoms/Button'
import EmptyState from '@/ui/components/molecules/EmptyState'

const meta = {
  component: EmptyState,
  parameters: { docs: { description: { component: 'Placeholder for empty lists.' } } },
} satisfies Meta<typeof EmptyState>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const WithAction: Story = {
  args: {
    icon: 'book-outline',
    title: 'No workouts yet',
    description: 'Log your first session to start your journal.',
    children: <Button>Log workout</Button>,
  },
}
