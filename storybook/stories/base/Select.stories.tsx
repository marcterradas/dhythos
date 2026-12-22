import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { fn } from 'storybook/test'
import Select from '@/ui/components/base/Select'

const meta = {
  component: Select,
  parameters: {
    docs: {
      description: {
        component:
          'Compact filter: a filled button showing the active option; tapping it opens a list with every option and a tick on the active one. Picking closes it. Filled = choose, outlined (Button) = act.',
      },
      story: { inline: false, iframeHeight: 420 },
    },
  },
  args: {
    label: 'Period',
    options: [
      { id: '30d', label: '30 days', active: true, onPress: fn() },
      { id: '3m', label: '3 months', onPress: fn() },
      { id: '1y', label: '1 year', onPress: fn() },
      { id: 'all', label: 'All time', onPress: fn() },
    ],
  },
} satisfies Meta<typeof Select>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
