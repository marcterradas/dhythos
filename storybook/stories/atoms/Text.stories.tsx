import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import Row from '@/ui/components/atoms/Row'
import Text from '@/ui/components/atoms/Text'

const meta = {
  component: Text,
  parameters: {
    docs: {
      description: {
        component:
          'Every piece of copy goes through this. Numbers are tabular so weights, times and ranks line up (brief §2.3).',
      },
    },
  },
  args: { children: 'Bench press 100 kg × 5' },
} satisfies Meta<typeof Text>
export default meta
type Story = StoryObj<typeof meta>

export const Body: Story = {}
export const Heading: Story = { args: { variant: 'h1' } }
export const Overline: Story = { args: { variant: 'overline' } }
export const Muted: Story = { args: { variant: 'muted' } }
export const Tone: Story = { args: { tone: 'danger' } }
export const Fill: Story = {
  args: { fill: true, numberOfLines: 1, children: 'A very long exercise name that truncates before the value' },
  render: args => (
    <Row>
      <Text {...args} />
      <Text weight="semibold">100 kg</Text>
    </Row>
  ),
}
