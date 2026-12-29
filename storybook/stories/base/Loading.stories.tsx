import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import Loading from '@/ui/components/base/Loading'

const meta = {
  component: Loading,
  parameters: {
    docs: {
      description: {
        component: 'What a screen shows until its data arrives: a spinner, or the error with a way to try again.',
      },
    },
  },
  args: { onRetry: () => {} },
} satisfies Meta<typeof Loading>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Failed: Story = { args: { error: new Error('offline') } }
