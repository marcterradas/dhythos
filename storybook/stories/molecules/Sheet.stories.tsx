import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { fn } from 'storybook/test'
import Button from '@/ui/components/atoms/Button'
import Text from '@/ui/components/atoms/Text'
import Sheet from '@/ui/components/molecules/Sheet'

const meta = {
  component: Sheet,
  parameters: {
    docs: {
      description: {
        component:
          'Bottom sheet: header (overline + title + close), scrollable body, optional fixed footer. Tapping the backdrop closes it.',
      },
      story: { inline: false, iframeHeight: 420 },
    },
  },
  args: {
    visible: true,
    onClose: fn(),
    overline: 'Journal',
    title: 'New entry',
    children: <Text variant="muted">Pick a sport and log the session.</Text>,
  },
} satisfies Meta<typeof Sheet>
export default meta
type Story = StoryObj<typeof meta>

export const Open: Story = {}
export const WithFooter: Story = { args: { footer: <Button>Save</Button> } }
