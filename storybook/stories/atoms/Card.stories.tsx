import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import Card from '@/ui/components/atoms/Card'
import Text from '@/ui/components/atoms/Text'

const meta = {
  component: Card,
  parameters: { docs: { description: { component: 'Bordered surface grouping related content.' } } },
  args: {
    children: (
      <>
        <Text variant="h3">Weekly goal</Text>
        <Text variant="muted">3 of 4 workouts done</Text>
      </>
    ),
  },
} satisfies Meta<typeof Card>
export default meta
type Story = StoryObj<typeof meta>

export const Surface: Story = {}
export const Elevated: Story = { args: { variant: 'elevated' } }
export const Ghost: Story = { args: { variant: 'ghost' } }
export const Accent: Story = { args: { variant: 'accent', padding: 'lg' } }
