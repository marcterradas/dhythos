import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import BarRow from '@/ui/components/molecules/BarRow'

const meta = {
  component: BarRow,
  parameters: {
    docs: { description: { component: 'Labelled horizontal bar: label + value on one line, bar under it.' } },
  },
  args: { label: 'Bench press', value: '100 kg', pct: 0.8 },
} satisfies Meta<typeof BarRow>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const VsPrevious: Story = { args: { secondaryPct: 0.65, caption: 'Last time: 90 kg × 5' } }
export const PersonalRecord: Story = { args: { pct: 1, tag: 'PR' } }
