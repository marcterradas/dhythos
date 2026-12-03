import { Pressable, StyleSheet, View } from 'react-native'
import Text from '@/ui/components/atoms/Text'
import { colors, space } from '@/ui/theme'

export type Tab<T extends string = string> = { id: T; label: string }

type Props<T extends string> = {
  tabs: Tab<T>[]
  /** Selected tab id. */
  value: T
  onChange: (id: T) => void
}

/** Underline tabs: selected one gets cream text + bar, hairline under all. */
export default function Tabs<T extends string>({ tabs, value, onChange }: Props<T>) {
  return (
    <View accessibilityRole="tablist" style={st.bar}>
      {tabs.map(t => (
        <Pressable key={t.id} accessibilityRole="tab" accessibilityState={{ selected: value === t.id }} style={[st.tab, value === t.id && st.on]} onPress={() => onChange(t.id)}>
          <Text variant="small" weight="semibold" color={value === t.id ? colors.text : colors.textDim}>{t.label}</Text>
        </Pressable>
      ))}
    </View>
  )
}

const st = StyleSheet.create({
  bar: { flexDirection: 'row', borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.borderStrong },
  tab: { flex: 1, alignItems: 'center', paddingVertical: space[3], minHeight: 44, borderBottomWidth: 2, borderBottomColor: 'transparent', marginBottom: -StyleSheet.hairlineWidth },
  on: { borderBottomColor: colors.accent },
})
