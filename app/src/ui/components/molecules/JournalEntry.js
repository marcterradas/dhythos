import { Pressable, StyleSheet, View } from 'react-native'
import { Link } from 'expo-router'
import Row from '@/ui/components/atoms/Row'
import SportIcon from '@/ui/components/atoms/SportIcon'
import Text from '@/ui/components/atoms/Text'
import StatRow from '@/ui/components/molecules/StatRow'
import { useJournalEntry } from '@/ui/hooks/useJournalEntry'
import { colors, space } from '@/ui/theme'

// One logged session, same anatomy as a feed post: who/what → numbers (always visible) → private note.
// Timeline item, not a card: hairline between items. Icon in a left column; title, stats and note share one text edge.
// Tap opens the workout detail. Style is flattened: Link asChild drops function/array styles.
// Props: entry, last (no bottom hairline).
export default function JournalEntry({ entry, last = false }) {
  const e = useJournalEntry(entry)
  return (
    <Link href={e.href} asChild>
      <Pressable style={StyleSheet.flatten([st.item, !last && st.sep])} accessibilityRole="link">
        <Row gap={3} align="flex-start">
          <SportIcon sport={entry.sport} size="sm" />
          <View style={st.body}>
            <View style={st.head}>
              <Text weight="semibold" numberOfLines={1}>{entry.title}</Text>
              <Text variant="dim">{e.meta}</Text>
            </View>
            <StatRow stats={e.stats} />
            {!!entry.notes && <Text variant="muted" numberOfLines={2}>{entry.notes}</Text>}
          </View>
        </Row>
      </Pressable>
    </Link>
  )
}

const st = StyleSheet.create({
  body: { flex: 1, minWidth: 0, gap: space[3] },
  head: { gap: 2, minHeight: 28, justifyContent: 'center' },
  item: { gap: space[3], paddingVertical: space[4] },
  sep: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.borderStrong },
})
