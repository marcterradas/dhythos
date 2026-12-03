import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import RankEmblem from '@/ui/components/atoms/RankEmblem'
import Row from '@/ui/components/atoms/Row'

const meta = {
  component: RankEmblem,
  parameters: {
    docs: {
      description: {
        component: 'Rankeds tier emblem (brief §7.2). Tiers differ by silhouette + glyph, never colour alone.',
      },
    },
  },
  args: { tier: 'gold', size: 'lg' },
} satisfies Meta<typeof RankEmblem>
export default meta
type Story = StoryObj<typeof meta>

export const Gold: Story = {}
export const WithLabel: Story = { args: { tier: 'diamond', label: 'Diamond' } }
export const Pending: Story = { args: { pending: true } }
export const AllTiers: Story = {
  render: args => (
    <Row gap={4} wrap>
      {(['unranked', 'initiate', 'bronze', 'silver', 'gold', 'diamond', 'titan'] as const).map(t => (
        <RankEmblem key={t} {...args} tier={t} label={t} />
      ))}
    </Row>
  ),
}
