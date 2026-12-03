import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import Avatar from '@/ui/components/atoms/Avatar'

const meta = {
  component: Avatar,
  parameters: { docs: { description: { component: 'Round profile picture, optional ring.' } } },
  args: { src: 'https://i.pravatar.cc/200?img=12' },
} satisfies Meta<typeof Avatar>
export default meta
type Story = StoryObj<typeof meta>

export const Medium: Story = {}
export const Large: Story = { args: { size: 'xl' } }
export const AccentRing: Story = { args: { size: 'lg', ring: 'accent' } }
export const UnseenStory: Story = { args: { size: 'lg', ring: 'story' } }
