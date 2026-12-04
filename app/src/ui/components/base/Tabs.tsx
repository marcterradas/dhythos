import { Pressable, StyleSheet, View } from 'react-native'
import Text from '@/ui/components/base/Text'
import { space, touch, makeStyles } from '@/ui/theme'
import type { TabsProps as Props } from '@/ui/components/types'

function useTabs<T extends string>({ tabs, value, onChange }: Props<T>) {
  return tabs.map(t => ({
    ...t,
    selected: value === t.id,
    tone: value === t.id ? ('default' as const) : ('dim' as const),
    onPress: () => onChange(t.id),
  }))
}

export default function Tabs<T extends string>(props: Props<T>) {
  const st = useSt()
  const tabs = useTabs(props)
  return (
    <View accessibilityRole="tablist" style={st.tabs}>
      {tabs.map(t => (
        <Pressable
          key={t.id}
          accessibilityRole="tab"
          accessibilityState={{ selected: t.selected }}
          style={[st.tabs__tab, t.selected && st['tabs__tab--selected']]}
          onPress={t.onPress}
        >
          <Text variant="small" weight="semibold" tone={t.tone}>
            {t.label}
          </Text>
        </Pressable>
      ))}
    </View>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    tabs: { flexDirection: 'row', borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.borderStrong },
    tabs__tab: {
      flex: 1,
      alignItems: 'center',
      paddingVertical: space[3],
      minHeight: touch,
      borderBottomWidth: 2,
      borderBottomColor: 'transparent',
      marginBottom: -StyleSheet.hairlineWidth,
    },
    'tabs__tab--selected': { borderBottomColor: colors.accent },
  }),
)
