import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { fn } from 'storybook/test'
import IconButton from '@/ui/components/atoms/IconButton'

const meta = {
  component: IconButton,
  args: { icon: 'close', label: 'Close', onPress: fn() },
} satisfies Meta<typeof IconButton>
export default meta
type Story = StoryObj<typeof meta>

export const Plain: Story = {}
export const Filled: Story = { args: { variant: 'filled' } }
export const Large: Story = { args: { icon: 'back', label: 'Back', size: 44 } }
