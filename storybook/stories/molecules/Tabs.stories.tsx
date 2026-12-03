import type { Meta, StoryObj } from '@storybook/react-native-web-vite'
import { useState } from 'react'
import Tabs from '@/ui/components/molecules/Tabs'

const tabs = [
  { id: 'log', label: 'Log' },
  { id: 'saved', label: 'Saved' },
  { id: 'progress', label: 'Progress' },
]

const meta = {
  component: Tabs,
  parameters: {
    docs: { description: { component: 'Underline tabs: selected one gets cream text + bar, hairline under all.' } },
  },
  args: { tabs, value: 'log', onChange: () => {} },
} satisfies Meta<typeof Tabs>
export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Interactive: Story = {
  render: function Render(args) {
    const [value, setValue] = useState(args.value)
    return <Tabs {...args} value={value} onChange={setValue} />
  },
}
