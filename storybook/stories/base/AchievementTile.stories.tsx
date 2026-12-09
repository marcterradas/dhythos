import { View } from 'react-native'
import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import AchievementTile from '@/ui/components/base/AchievementTile'
import { rem } from '@/ui/theme'

const meta = {
  component: AchievementTile,
  decorators: [
    Story => (
      <View style={{ width: rem(8.75) }}>
        <Story />
      </View>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'Achievement with level pips and progress to the next level. With `onPress` it toggles; `pinned` marks the ones shown on the profile.',
      },
    },
  },
  args: {
    a: {
      icon: 'barbell-outline',
      label: '100 kg bench press',
      valueLabel: '85 kg / 100 kg',
      earned: true,
      done: false,
      level: 2,
      levels: 4,
      progress: 0.6,
    },
  },
} satisfies Meta<typeof AchievementTile>
export default meta
type Story = StoryObj<typeof meta>

export const InProgress: Story = {}
export const Locked: Story = {
  args: { a: { ...meta.args.a, earned: false, level: 0, progress: 0.2, valueLabel: '20 kg / 60 kg' } },
}
export const MaxedOut: Story = { args: { a: { ...meta.args.a, done: true, level: 4, progress: 1 } } }
export const Pinned: Story = { args: { pinned: true, onPress: () => {} } }
