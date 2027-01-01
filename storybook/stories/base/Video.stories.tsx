import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { View } from 'react-native'
import Video from '@/ui/components/base/Video'

const meta = {
  component: Video,
  parameters: {
    docs: {
      description: {
        component:
          'A video with the player’s own controls. Nothing is downloaded until play is tapped: a feed full of videos costs no data.',
      },
    },
  },
  args: { src: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4' },
} satisfies Meta<typeof Video>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Fill: Story = {
  args: { fill: true },
  render: args => (
    <View style={{ width: 240, height: 240 }}>
      <Video {...args} />
    </View>
  ),
}
