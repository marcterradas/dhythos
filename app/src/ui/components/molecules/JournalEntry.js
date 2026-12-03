import { Pressable, StyleSheet, View } from 'react-native'
import { Link } from 'expo-router'
import Row from '@/ui/components/atoms/Row'
import SportIcon from '@/ui/components/atoms/SportIcon'
import Text from '@/ui/components/atoms/Text'
import StatRow from '@/ui/components/molecules/StatRow'
import { MOODS, sportOf } from 'shared/domain/catalog'
import { formatMinutes } from 'shared/domain/journal'
import { SATISFACTION } from 'shared/domain/session'
import { parseYmd } from 'shared/domain/dates'
import { colors, space } from '@/ui/theme'

const fmtDate = ymd => new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).format(parseYmd(ymd))

// One logged session, same anatomy as a feed post: who/what → numbers (always visible) → private note.
// Timeline item, not a card: the list draws the hairlines. Tap opens the workout detail.
// Props: entry, last (no bottom hairline).
export default function JournalEntry({ entry: e, last = false }) {
  const mood = MOODS.find(m => m.id === e.mood)
  return (
    <Link href={`/session/${e.id}`} asChild>
      <Pressable style={({ pressed }) => [st.item, !last && st.sep, pressed && { opacity: 0.7 }]} accessibilityRole="link">
        <Row gap={3}>
          <SportIcon sport={e.sport} size="sm" />
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text weight="semibold" numberOfLines={1}>{e.title}</Text>
            <Text variant="dim">{fmtDate(e.date)} · {sportOf(e.sport)?.label ?? e.sport}{mood ? ` · ${mood.label}` : ''}{e.source === 'manual' ? ' · Manual' : ''}</Text>
          </View>
        </Row>
        <StatRow stats={[
          e.durationMin && ['Time', formatMinutes(e.durationMin)],
          e.distanceKm && ['Distance', `${e.distanceKm} km`],
          e.volumeKg && ['Volume', `${e.volumeKg.toLocaleString('en')} kg`],
          e.rpe && ['Effort', `${e.rpe}/10`],
          e.satisfaction && ['Felt', SATISFACTION[e.satisfaction - 1]],
          e.exercises?.length && ['Sets', e.exercises.reduce((a, x) => a + x.sets.length, 0)],
        ]} />
        {!!e.notes && <Text variant="small" color={colors.textMuted} style={{ lineHeight: 21 }}>{e.notes}</Text>}
      </Pressable>
    </Link>
  )
}

const st = StyleSheet.create({
  item: { gap: space[3], paddingVertical: space[4] },
  sep: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.borderStrong },
})
