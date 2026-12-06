import { ScrollView, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useWide } from '@/ui/hooks/useWide'
import { layoutMax, space, useColors, rem } from '@/ui/theme'

// Page shell: safe area + centered max-width column (web/tablet). scroll=false for fixed layouts.
// `aside` = optional right rail, shown only at bp.rail+ (collapse the rail first).
// `header` = top bar: pinned above the scroll on phones (like the bottom bar), scrolls with the page when wide.
export default function Screen({ children, scroll = true, edges = ['top'], style, aside, header }) {
  const colors = useColors()
  const rail = useWide('rail') && aside
  const pinned = !useWide() && header
  if (header && !pinned) children = [<View key="header">{header}</View>, children]
  const inner = {
    width: '100%',
    maxWidth: layoutMax,
    alignSelf: 'center',
    padding: space[4],
    gap: space[3],
    paddingBottom: space[10],
  }
  const body = rail ? (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'flex-start',
        gap: space[8],
        width: '100%',
        maxWidth: rem(40) + 300 + space[8],
        alignSelf: 'center',
      }}
    >
      <View style={[inner, { flex: 1, maxWidth: rem(40) }, style]}>{children}</View>
      <View style={{ width: rem(18.75), paddingTop: space[4], gap: space[6] }}>{aside}</View>
    </View>
  ) : null
  return (
    <SafeAreaView edges={edges} style={{ flex: 1, backgroundColor: colors.bg }}>
      {pinned && (
        <View
          style={{
            paddingHorizontal: space[4],
            paddingVertical: space[1],
            backgroundColor: colors.bgElevated,
            borderBottomWidth: StyleSheet.hairlineWidth,
            borderBottomColor: colors.borderStrong,
          }}
        >
          {header}
        </View>
      )}
      {rail ? (
        <ScrollView keyboardShouldPersistTaps="handled">{body}</ScrollView>
      ) : scroll ? (
        <ScrollView contentContainerStyle={[inner, style]} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        <View style={[inner, { flex: 1 }, style]}>{children}</View>
      )}
    </SafeAreaView>
  )
}
