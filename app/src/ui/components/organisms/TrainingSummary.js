import { ScrollView, StyleSheet, View } from 'react-native'
import { SPORT_TYPES, WEEKDAYS } from 'shared/domain/catalog'
import { ymd } from 'shared/domain/dates'
import { makeStyles, radius, space, sportColor, useColors, rem } from '@/ui/theme'
import Row from '@/ui/components/base/Row'
import Text from '@/ui/components/base/Text'
import { weekdayName } from '@/ui/format'
import { useT } from '@/ui/i18n'

const WEEKS = 12
// 0 = rest, 1–4 = intensity buckets: accent at rising opacity (#rrggbbaa; monochrome palette)
const useLevelBg = makeStyles(colors => [
  colors.surface2,
  colors.accent + '40',
  colors.accent + '73',
  colors.accent + 'b3',
  colors.accent,
])

// ponytail: computed every render from the journal entries the screen passes in
function buildGrid(entries) {
  const byDate = new Map()
  for (const e of entries) {
    const prev = byDate.get(e.date)
    byDate.set(e.date, { minutes: (prev?.minutes || 0) + (e.durationMin || 0) })
  }
  const end = new Date()
  end.setHours(0, 0, 0, 0)
  end.setDate(end.getDate() + ((7 - end.getDay()) % 7)) // to Sunday of this week
  const start = new Date(end)
  start.setDate(end.getDate() - (WEEKS * 7 - 1))

  // oldest → newest, one column per week, Mon first
  return Array.from({ length: WEEKS }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => {
      const day = new Date(start)
      day.setDate(start.getDate() + w * 7 + d)
      const key = ymd(day)
      const hit = byDate.get(key)
      const level = !hit ? 0 : hit.minutes >= 75 ? 4 : hit.minutes >= 50 ? 3 : hit.minutes >= 25 ? 2 : 1
      return { key, level }
    }),
  )
}

function buildSplit(entries) {
  const total = entries.reduce((a, e) => a + (e.durationMin || 0), 0) || 1
  return SPORT_TYPES.map(sp => {
    const min = entries.filter(e => e.sport === sp.id).reduce((a, e) => a + (e.durationMin || 0), 0)
    return { ...sp, min, pct: Math.round((min / total) * 100) }
  })
    .filter(sp => sp.min)
    .sort((a, b) => b.min - a.min)
}

// `entries` = journal entries (api.getJournal).
export default function TrainingSummary({ entries }) {
  const t = useT()
  const colors = useColors()
  const LEVEL_BG = useLevelBg()
  const dayLabels = WEEKDAYS.map((d, i) => (i % 2 ? '' : weekdayName(d.id, 'narrow')))
  const grid = buildGrid(entries)
  const split = buildSplit(entries)
  const activeDays = grid.flat().filter(d => d.level).length

  return (
    <View style={{ gap: space[5] }}>
      <View style={st.trainingSummary__section}>
        <Row gap={3} align="baseline" justify="space-between">
          <Text variant="overline" tone="muted">
            {t('summary.lastWeeks', { count: WEEKS })}
          </Text>
          <Text variant="dim">{t('summary.activeDays', { count: activeDays })}</Text>
        </Row>
        <Row align="flex-start">
          <View style={st.trainingSummary__dayLabels}>
            {dayLabels.map((l, i) => (
              <View key={i} style={st.trainingSummary__dayLabel}>
                <Text variant="dim">{l}</Text>
              </View>
            ))}
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={st.trainingSummary__grid}
          >
            {grid.map((week, w) => (
              <View key={w} style={st.trainingSummary__week}>
                {week.map(d => (
                  <View key={d.key} style={[st.trainingSummary__cell, { backgroundColor: LEVEL_BG[d.level] }]} />
                ))}
              </View>
            ))}
          </ScrollView>
        </Row>
        <Row gap={1}>
          <Text variant="dim">{t('common.rest')}</Text>
          {LEVEL_BG.map((bg, l) => (
            <View key={l} style={[st.trainingSummary__cell, { backgroundColor: bg }]} />
          ))}
          <Text variant="dim">{t('summary.maxLevel')}</Text>
        </Row>
      </View>

      <View style={st.trainingSummary__section}>
        <Text variant="overline" tone="muted">
          {t('summary.split')}
        </Text>
        <View style={st.trainingSummary__splitBar}>
          {split.map(sp => (
            <View key={sp.id} style={{ width: `${sp.pct}%`, backgroundColor: sportColor(sp.id, colors) }} />
          ))}
        </View>
        <View style={st.trainingSummary__legend}>
          {split.map(sp => (
            <View key={sp.id} style={st.trainingSummary__legendItem}>
              <View style={[st.trainingSummary__legendDot, { backgroundColor: sportColor(sp.id, colors) }]} />
              <Text variant="dim" tone="muted" fill>
                {t(`sport.${sp.id}`)}
              </Text>
              <Text variant="dim" tone="default">
                {sp.pct}%
              </Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  )
}

const st = StyleSheet.create({
  trainingSummary__section: { gap: space[3] },
  trainingSummary__week: { gap: rem(0.1875) },
  trainingSummary__dayLabels: { gap: rem(0.1875) },
  trainingSummary__grid: { gap: rem(0.1875) },
  trainingSummary__dayLabel: { height: rem(1), justifyContent: 'center' },
  trainingSummary__cell: { width: rem(0.75), height: rem(0.75), borderRadius: rem(0.1875) },
  trainingSummary__splitBar: {
    flexDirection: 'row',
    gap: rem(0.125),
    height: rem(0.625),
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  trainingSummary__legend: { flexDirection: 'row', flexWrap: 'wrap', rowGap: space[2], columnGap: space[3] },
  trainingSummary__legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space[2],
    minWidth: rem(8.125),
    flexGrow: 1,
    flexBasis: rem(8.125),
  },
  trainingSummary__legendDot: { width: rem(0.5), height: rem(0.5), borderRadius: rem(0.25) },
})
