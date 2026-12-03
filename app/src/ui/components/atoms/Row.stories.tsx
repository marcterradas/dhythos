import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import Chip from '@/ui/components/atoms/Chip'
import Row from '@/ui/components/atoms/Row'

const meta = {
  component: Row,
  args: { children: ['Strength', 'Running', 'Cycling', 'Yoga', 'Swimming'].map(s => <Chip key={s}>{s}</Chip>) },
} satisfies Meta<typeof Row>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const WideGap: Story = { args: { gap: 6 } }
export const Wrapping: Story = { args: { wrap: true, style: { maxWidth: 240 } } }
