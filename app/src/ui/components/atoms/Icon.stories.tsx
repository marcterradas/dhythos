import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import Icon from '@/ui/components/atoms/Icon'

const meta = {
  component: Icon,
  args: { name: 'barbell-outline', size: 32 },
} satisfies Meta<typeof Icon>
export default meta
type Story = StoryObj<typeof meta>

export const Ionicon: Story = {}
export const Alias: Story = { args: { name: 'bell' } }
