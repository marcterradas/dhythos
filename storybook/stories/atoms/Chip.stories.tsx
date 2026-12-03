import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { fn } from 'storybook/test'
import Chip from '@/ui/components/atoms/Chip'

const meta = {
  component: Chip,
  parameters: {
    docs: { description: { component: 'Selectable filter/option. Subtle radius, not a pill (brief §2.3).' } },
  },
  args: { children: 'Strength', onPress: fn() },
} satisfies Meta<typeof Chip>
export default meta
type Story = StoryObj<typeof meta>

export const Idle: Story = {}
export const Active: Story = { args: { active: true } }
export const Small: Story = { args: { size: 'sm' } }
