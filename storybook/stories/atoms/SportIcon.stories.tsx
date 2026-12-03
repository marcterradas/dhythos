import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import SportIcon from '@/ui/components/atoms/SportIcon'

const meta = {
  component: SportIcon,
  parameters: { docs: { description: { component: 'Sport glyph in a rounded tile.' } } },
  args: { sport: 'strength' },
} satisfies Meta<typeof SportIcon>
export default meta
type Story = StoryObj<typeof meta>

export const Strength: Story = {}
export const Running: Story = { args: { sport: 'running', size: 'lg' } }
export const Small: Story = { args: { sport: 'yoga', size: 'sm' } }
