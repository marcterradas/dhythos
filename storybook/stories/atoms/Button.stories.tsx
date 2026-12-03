import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { fn } from 'storybook/test'
import Button from '@/ui/components/atoms/Button'
import Row from '@/ui/components/atoms/Row'

const meta = {
  component: Button,
  parameters: {
    docs: {
      description: { component: "Every tappable action that isn't an icon: bordered, bold, ≥ 44px touch target." },
    },
  },
  args: { children: 'Start workout', onPress: fn() },
} satisfies Meta<typeof Button>
export default meta
type Story = StoryObj<typeof meta>

export const Primary: Story = {}
export const Secondary: Story = { args: { variant: 'secondary' } }
export const Ghost: Story = { args: { variant: 'ghost' } }
export const Danger: Story = { args: { variant: 'danger', children: 'Delete' } }
export const Small: Story = { args: { size: 'sm', variant: 'secondary', children: 'See all' } }
export const Large: Story = { args: { size: 'lg' } }
export const Disabled: Story = { args: { disabled: true } }
export const AsLink: Story = { args: { href: '/journal', variant: 'secondary', children: 'Open journal' } }
export const WithIcon: Story = { args: { icon: 'logo-google', variant: 'secondary', children: 'Google' } }
export const Fill: Story = {
  args: { fill: true },
  render: args => (
    <Row>
      <Button {...args} variant="secondary">
        Cancel
      </Button>
      <Button {...args}>Save</Button>
    </Row>
  ),
}
