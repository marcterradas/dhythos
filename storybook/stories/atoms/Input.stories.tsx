import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import Input from '@/ui/components/atoms/Input'

const meta = {
  component: Input,
  parameters: {
    docs: {
      description: {
        component: 'Text field with optional label and error. Other TextInput props pass through (no style).',
      },
    },
  },
  args: { label: 'Handle', placeholder: '@you' },
} satisfies Meta<typeof Input>
export default meta
type Story = StoryObj<typeof meta>

export const Empty: Story = {}
export const Filled: Story = { args: { defaultValue: '@marc' } }
export const WithError: Story = { args: { defaultValue: '@m', error: 'At least 3 characters' } }
