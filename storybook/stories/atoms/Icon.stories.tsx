import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import Icon from '@/ui/components/atoms/Icon'

const meta = {
  component: Icon,
  parameters: { docs: { description: { component: 'Ionicons glyph in a fixed size and tone.' } } },
  args: { name: 'barbell-outline', size: 'xxl' },
} satisfies Meta<typeof Icon>
export default meta
type Story = StoryObj<typeof meta>

export const Ionicon: Story = {}
export const Alias: Story = { args: { name: 'bell' } }
export const Dim: Story = { args: { tone: 'dim' } }
