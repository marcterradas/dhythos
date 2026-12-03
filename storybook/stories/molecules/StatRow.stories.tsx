import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import StatRow from '@/ui/components/molecules/StatRow'

const meta = {
  component: StatRow,
  parameters: {
    docs: {
      description: {
        component: 'Strava-style numbers: small label over a big value, hairline dividers. Renders nothing when empty.',
      },
    },
  },
  args: {
    stats: [
      ['Time', '1h 02m'],
      ['Volume', '8,450 kg'],
      ['Effort', '8/10'],
    ],
  },
} satisfies Meta<typeof StatRow>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const SkipsMissing: Story = { args: { stats: [['Time', '54m'], null, ['Distance', '10 km']] } }
