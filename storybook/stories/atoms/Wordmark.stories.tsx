import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import Wordmark from '@/ui/components/atoms/Wordmark'

const meta = {
  component: Wordmark,
  parameters: {
    docs: { description: { component: 'Temple/path mark (from app/assets/logo.svg) + uppercase, wide-tracked name.' } },
  },
} satisfies Meta<typeof Wordmark>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Large: Story = { args: { size: 'lg' } }
export const MarkOnly: Story = { args: { markOnly: true } }
