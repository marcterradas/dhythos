import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { View } from 'react-native'
import Toast from '@/ui/components/base/Toast'
import { rem } from '@/ui/theme'

const meta = {
  component: Toast,
  parameters: {
    docs: {
      description: {
        component:
          'Floating message at the bottom, optional link action; pair with useToast(). Renders nothing without a message.',
      },
    },
  },
  decorators: [
    Story => (
      <View style={{ height: rem(7.5) }}>
        <Story />
      </View>
    ),
  ],
  args: { message: 'Workout saved' },
} satisfies Meta<typeof Toast>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const WithAction: Story = { args: { message: 'Added to your plan', action: 'View plan', href: '/journal' } }
