import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { View } from 'react-native'
import Toast from '@/ui/components/molecules/Toast'

const meta = {
  component: Toast,
  decorators: [Story => <View style={{ height: 120 }}><Story /></View>],
  args: { message: 'Workout saved' },
} satisfies Meta<typeof Toast>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
