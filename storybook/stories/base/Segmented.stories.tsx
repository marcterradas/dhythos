import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { fn } from 'storybook/test'
import Segmented from '@/ui/components/base/Segmented'

const meta = {
  component: Segmented,
  parameters: {
    docs: {
      description: {
        component:
          'One choice out of two or three that are always visible: Week / Month, the theme, the language. The whole track is 44px tall. For filters that can be combined use Chip, for more than three options use Select, to switch between the parts of a screen use Tabs.',
      },
    },
  },
  args: {
    label: 'Calendar view',
    value: 'week',
    options: [
      { id: 'week', label: 'Week' },
      { id: 'month', label: 'Month' },
    ],
    onChange: fn(),
  },
} satisfies Meta<typeof Segmented>
export default meta
type Story = StoryObj<typeof meta>

export const Two: Story = {}
export const Three: Story = {
  args: {
    label: 'Theme',
    value: 'system',
    options: [
      { id: 'system', label: 'System' },
      { id: 'light', label: 'Light' },
      { id: 'dark', label: 'Dark' },
    ],
  },
}
export const Fill: Story = { args: { fill: true } }
