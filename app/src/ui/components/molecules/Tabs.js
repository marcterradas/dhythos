import { Pressable, StyleSheet, View } from 'react-native'
import Text from '@/ui/components/atoms/Text'
import { colors, space } from '@/ui/theme'

// Underline tabs (timeline style): cream text + bar on the selected one, hairline under all. tabs: [{ id, label }].
export default function Tabs({ tabs, value, onChange }) {
  return (
    <View accessibilityRole="tablist" style={st.bar}>
      {tabs.map(t => {
        const on = value === t.id
        return (
          <Pressable key={t.id} accessibilityRole="tab" accessibilityState={{ selected: on }} style={[st.tab, on && st.on]} onPress={() => onChange(t.id)}>
            <Text variant="small" weight="semibold" color={on ? colors.text : colors.textDim}>{t.label}</Text>
          </Pressable>
        )
      })}
    </View>
  )
}

const st = StyleSheet.create({
  bar: { flexDirection: 'row', borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.borderStrong },
  tab: { flex: 1, alignItems: 'center', paddingVertical: space[3], minHeight: 44, borderBottomWidth: 2, borderBottomColor: 'transparent', marginBottom: -StyleSheet.hairlineWidth },
  on: { borderBottomColor: colors.accent },
})
