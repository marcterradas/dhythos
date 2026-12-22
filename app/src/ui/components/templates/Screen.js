import { ScrollView, StyleSheet, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useWide } from '@/ui/hooks/useWide'
import { layoutMax, layoutSplit, space, useColors } from '@/ui/theme'

// Page shell: safe area + centered max-width column (web/tablet). scroll=false for fixed layouts.
// `header` = top bar: pinned above the scroll on phones (like the bottom bar), scrolls with the page when wide.
// `split` = the page has two columns from bp.split up, so the column grows to layoutSplit.
export default function Screen({ children, scroll = true, edges = ['top'], style, header, split = false }) {
  const colors = useColors()
  const twoColumns = useWide('split') && split
  const pinned = !useWide() && header
  if (header && !pinned) children = [<View key="header">{header}</View>, children]
  const inner = {
    width: '100%',
    maxWidth: twoColumns ? layoutSplit : layoutMax,
    alignSelf: 'center',
    padding: space[4],
    ...(twoColumns && { paddingHorizontal: space[8] }),
    gap: space[3],
    paddingBottom: space[10],
  }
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
      {scroll ? (
        <ScrollView contentContainerStyle={[inner, style]} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        <View style={[inner, { flex: 1 }, style]}>{children}</View>
      )}
    </SafeAreaView>
  )
}
