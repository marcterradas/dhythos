import type { Preview } from '@storybook/react-native-web-vite'
import { View } from 'react-native'
import { colors, space } from '@/ui/theme'

const preview: Preview = {
  tags: ['autodocs'],
  parameters: {
    backgrounds: { disable: true },
    layout: 'fullscreen',
    options: { storySort: { order: ['Logic', ['Architecture', 'Home', 'Journal', 'Workout'], 'base'] } },
  },
  decorators: [
    Story => (
      <View style={{ backgroundColor: colors.bg, padding: space[4], minHeight: '100%' }}>
        <Story />
      </View>
    ),
  ],
}
export default preview
