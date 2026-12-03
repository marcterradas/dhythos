import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import ProgressRing from '@/ui/components/molecules/ProgressRing'
import Text from '@/ui/components/atoms/Text'

const meta = {
  component: ProgressRing,
  parameters: { docs: { description: { component: 'Circular progress built from Views (no SVG).' } } },
  args: { value: 0.75, children: <Text variant="h3">3/4</Text> },
} satisfies Meta<typeof ProgressRing>
export default meta
type Story = StoryObj<typeof meta>

export const ThreeQuarters: Story = {}
export const Quarter: Story = { args: { value: 0.25, children: <Text variant="h3">1/4</Text> } }
export const Small: Story = { args: { size: 'sm', children: undefined } }
