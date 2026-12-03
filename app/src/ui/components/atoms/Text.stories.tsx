import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import Text from '@/ui/components/atoms/Text'

const meta = {
  component: Text,
  args: { children: 'Bench press 100 kg × 5' },
} satisfies Meta<typeof Text>
export default meta
type Story = StoryObj<typeof meta>

export const Body: Story = {}
export const Heading: Story = { args: { variant: 'h1' } }
export const Overline: Story = { args: { variant: 'overline' } }
export const Muted: Story = { args: { variant: 'muted' } }
