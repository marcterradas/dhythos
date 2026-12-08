import { StyleSheet, View } from 'react-native'
import Button from '@/ui/components/base/Button'
import Row from '@/ui/components/base/Row'
import SportIcon from '@/ui/components/base/SportIcon'
import Text from '@/ui/components/base/Text'
import { useJournalEntry } from '@/ui/hooks/useJournalEntry'
import { space, makeStyles, rem } from '@/ui/theme'
import type { JournalEntryProps as Props } from '@/ui/components/types'

export default function JournalEntry({ entry, last = false, readOnly = false }: Props) {
  const st = useSt()
  const e = useJournalEntry(entry)
  return (
    <View style={[st.journalEntry, !last && st['journalEntry--separated']]}>
      <Row gap={3}>
        <SportIcon sport={entry.sport} size="sm" />
        <View style={st.journalEntry__head}>
          <Text weight="semibold" numberOfLines={1}>
            {entry.title}
          </Text>
          <Text variant="dim">{e.meta}</Text>
        </View>
      </Row>
      {e.exercises.length > 0 && (
        <View>
          <View style={st.journalEntry__row}>
            <View style={st.journalEntry__name}>
              <Text variant="overline" numberOfLines={1}>
                {e.nameColumn}
              </Text>
            </View>
            {e.columns.map(c => (
              <View key={c.key} style={st[`journalEntry__cell--${c.key}`]}>
                <Text variant="overline" align="right" numberOfLines={1}>
                  {c.label}
                </Text>
              </View>
            ))}
          </View>
          {e.exercises.map(x => (
            <View key={x.name} style={[st.journalEntry__row, st['journalEntry__row--exercise']]}>
              <View style={st.journalEntry__name}>
                <Text weight="semibold" numberOfLines={2}>
                  {x.name}
                </Text>
              </View>
              {x.cells.map(c => (
                <View key={c.key} style={st[`journalEntry__cell--${c.key}`]}>
                  <Text align="right">{c.value}</Text>
                </View>
              ))}
            </View>
          ))}
        </View>
      )}
      {!readOnly && (
        <View style={st.journalEntry__open}>
          <Button variant="secondary" size="sm" href={e.href}>
            {e.openLabel}
          </Button>
        </View>
      )}
    </View>
  )
}

const useSt = makeStyles(colors =>
  StyleSheet.create({
    journalEntry: { gap: space[3], paddingVertical: space[4] },
    'journalEntry--separated': { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.borderStrong },
    journalEntry__head: { flex: 1, minWidth: 0, gap: rem(0.125) },
    journalEntry__row: { flexDirection: 'row', alignItems: 'center', gap: space[2], paddingVertical: space[2] },
    'journalEntry__row--exercise': { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
    journalEntry__name: { flex: 1, minWidth: 0 },
    'journalEntry__cell--sets': { width: rem(3.75) },
    'journalEntry__cell--reps': { width: rem(3.5) },
    'journalEntry__cell--kg': { width: rem(3) },
    'journalEntry__cell--rest': { width: rem(5) },
    journalEntry__open: { alignSelf: 'flex-start' },
  }),
)
