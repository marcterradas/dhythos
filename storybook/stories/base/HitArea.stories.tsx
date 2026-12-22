import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { View } from 'react-native'
import Button from '@/ui/components/base/Button'
import HitArea from '@/ui/components/base/HitArea'

const meta = {
  component: HitArea,
  parameters: {
    docs: {
      description: {
        component:
          'Invisible layer that extends the touch area of a Pressable smaller than 44px. react-native-web ignores `hitSlop`, so on the web a 28px chip was really 28px to a finger; on iOS and Android it renders nothing and `hitSlop` does the work. Put it as the first child of the Pressable and pass the same value to `hitSlop`. Button, IconButton and Chip already include it.',
      },
    },
  },
  render: () => (
    <View style={{ alignItems: 'flex-start' }}>
      <Button size="sm" variant="secondary">
        Tap just above me
      </Button>
    </View>
  ),
} satisfies Meta<typeof HitArea>
export default meta
type Story = StoryObj<typeof meta>

export const InsideAButton: Story = {}
