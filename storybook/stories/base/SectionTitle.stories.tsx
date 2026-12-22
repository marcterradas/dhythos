import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { fn } from 'storybook/test'
import SectionTitle from '@/ui/components/base/SectionTitle'

const meta = {
  component: SectionTitle,
  parameters: {
    docs: {
      description: { component: 'Section header: h3 title in sentence case, optional meta and action on the right.' },
    },
  },
  args: { children: 'This week' },
} satisfies Meta<typeof SectionTitle>
export default meta
type Story = StoryObj<typeof meta>

export const Plain: Story = {}
export const WithMeta: Story = { args: { meta: '3 workouts' } }
export const WithAction: Story = { args: { action: 'See all', onAction: fn() } }
