import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { fn } from 'storybook/test'
import Dialog from '@/ui/components/molecules/Dialog'
import Text from '@/ui/components/atoms/Text'

const meta = {
  component: Dialog,
  parameters: {
    docs: {
      description: { component: 'Centered modal with header and scrollable body. Tapping the backdrop closes it.' },
      story: { inline: false, iframeHeight: 360 },
    },
  },
  args: {
    open: true,
    onClose: fn(),
    title: 'How ranks work',
    sub: 'Strength boards',
    children: <Text variant="muted">Your best lift with video, relative to bodyweight, sets your tier.</Text>,
  },
} satisfies Meta<typeof Dialog>
export default meta
type Story = StoryObj<typeof meta>

export const Open: Story = {}
export const NoSubtitle: Story = { args: { sub: undefined } }
