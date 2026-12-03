import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { fn } from 'storybook/test'
import Chip from '@/ui/components/atoms/Chip'

const meta = {
  component: Chip,
  args: { children: 'Strength', onPress: fn() },
} satisfies Meta<typeof Chip>
export default meta
type Story = StoryObj<typeof meta>

export const Idle: Story = {}
export const Active: Story = { args: { active: true } }
export const Small: Story = { args: { size: 'sm' } }
