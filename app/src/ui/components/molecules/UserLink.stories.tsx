import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import UserLink from '@/ui/components/molecules/UserLink'

const meta = {
  component: UserLink,
  args: { user: { username: 'marc' } },
} satisfies Meta<typeof UserLink>
export default meta
type Story = StoryObj<typeof meta>

export const Handle: Story = {}
export const CustomText: Story = { args: { children: 'Marc T.' } }
export const FromString: Story = { args: { user: '@lena' } }
