import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import Button from '@/ui/components/base/Button'
import FocusRing from '@/ui/components/base/FocusRing'

const meta = {
  component: FocusRing,
  parameters: {
    docs: {
      description: {
        component:
          'Mounted once, in the root layout. Web only: a 2px ring in the accent colour around whatever has keyboard focus, and native scrollbars that follow the theme. Press Tab to see it.',
      },
    },
  },
  render: () => (
    <>
      <FocusRing />
      <Button variant="secondary">Press Tab</Button>
    </>
  ),
} satisfies Meta<typeof FocusRing>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
