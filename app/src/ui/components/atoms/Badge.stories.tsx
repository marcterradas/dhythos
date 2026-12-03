import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import Badge from '@/ui/components/atoms/Badge'

const meta = {
  component: Badge,
  args: { children: 'New PR' },
} satisfies Meta<typeof Badge>
export default meta
type Story = StoryObj<typeof meta>

export const Neutral: Story = {}
export const Success: Story = { args: { tone: 'success', icon: 'trophy-outline' } }
export const Danger: Story = { args: { tone: 'danger', children: 'Reported' } }
export const Sport: Story = { args: { tone: 'running', children: 'Running' } }
