import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import Wordmark from '@/ui/components/atoms/Wordmark'

const meta = { component: Wordmark } satisfies Meta<typeof Wordmark>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Large: Story = { args: { size: 28 } }
export const MarkOnly: Story = { args: { markOnly: true } }
