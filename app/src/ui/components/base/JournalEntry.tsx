import { Pressable, StyleSheet, View } from 'react-native'
import { Link } from 'expo-router'
import Row from '@/ui/components/base/Row'
import SportIcon from '@/ui/components/base/SportIcon'
import Text from '@/ui/components/base/Text'
import StatRow from '@/ui/components/base/StatRow'
import { useJournalEntry } from '@/ui/hooks/useJournalEntry'
import { space, makeStyles, rem } from '@/ui/theme'
import type { JournalEntryProps as Props } from '@/ui/components/types'

export default function JournalEntry({ entry, last = false }: Props) {
  const st = useSt()
  const e = useJournalEntry(entry)
  return (
    <Link href={e.href} asChild>
      <Pressable
        style={StyleSheet.flatten([st.journalEntry, !last && st['journalEntry--separated']])}
        accessibilityRole="link"
      >
        <Row gap={3} align="flex-start">
          <SportIcon sport={entry.sport} size="sm" />
          <View style={st.journalEntry__body}>
            <View style={st.journalEntry__head}>
              <Text weight="semibold" numberOfLines={1}>
                {entry.title}
              </Text>
              <Text variant="dim">{e.meta}</Text>
            </View>
            <StatRow stats={e.stats} />
            {!!entry.notes && (
              <Text variant="muted" numberOfLines={2}>
                {entry.notes}
              </Text>
            )}
          </View>
        </Row>
      </Pressable>
    </Link>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    journalEntry__body: { flex: 1, minWidth: 0, gap: space[3] },
    journalEntry__head: { gap: rem(0.125), minHeight: rem(1.75), justifyContent: 'center' },
    journalEntry: { gap: space[3], paddingVertical: space[4] },
    'journalEntry--separated': { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.borderStrong },
  }),
)
