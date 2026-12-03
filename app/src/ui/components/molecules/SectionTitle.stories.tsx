import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { fn } from 'storybook/test'
import SectionTitle from '@/ui/components/molecules/SectionTitle'

const meta = {
  component: SectionTitle,
  args: { children: 'This week' },
} satisfies Meta<typeof SectionTitle>
export default meta
type Story = StoryObj<typeof meta>

export const Plain: Story = {}
export const WithMeta: Story = { args: { meta: '3 workouts' } }
export const WithAction: Story = { args: { action: 'See all', onAction: fn() } }
