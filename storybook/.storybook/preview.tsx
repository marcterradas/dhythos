import type { Preview } from '@storybook/react-native-web-vite'
import { View } from 'react-native'
import { space, useColors } from '@/ui/theme'

function Canvas({ children }: { children: React.ReactNode }) {
  const colors = useColors()
  return <View style={{ backgroundColor: colors.bg, padding: space[4], minHeight: '100%' }}>{children}</View>
}

const preview: Preview = {
  tags: ['autodocs'],
  parameters: {
    backgrounds: { disable: true },
    layout: 'fullscreen',
    options: { storySort: { order: ['Logic', ['Architecture', 'Home', 'Journal', 'Workout'], 'base'] } },
  },
  decorators: [
    Story => (
      <Canvas>
        <Story />
      </Canvas>
    ),
  ],
}
export default preview
