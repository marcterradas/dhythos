import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { externalVolumeKg, formatMinutes } from 'shared/domain/journal'
import Row from '@/ui/components/atoms/Row'
import Text from '@/ui/components/atoms/Text'
import { colors, fs, radius, space } from '@/ui/theme'

const PREVIEW = 3 // exercises shown before "Show N more"

// Strava-style activity summary at the top of a post: label over value, hairline dividers,
// then exercise rows (strength) or splits (runs). Only real logged fields: no calories / heart rate,
// volume only from loaded sets. `expanded` = show everything (post detail screen).
export default function WorkoutSummary({ post, expanded = false }) {
  const [open, setOpen] = useState(expanded)
  const s = post.stats ?? {}
  const exercises = post.exercises ?? []
  const splits = post.splits ?? []
  const prs = exercises.filter(e => e.pr).length
  const volume = externalVolumeKg(exercises)

  // [label, value]; missing fields are skipped, never shown as 0.
  const stats = [
    s.distanceKm && ['Distance', `${s.distanceKm.toFixed(1)} km`],
    s.paceMinKm && ['Pace', `${s.paceMinKm} /km`],
    s.avgKmh && ['Avg speed', `${s.avgKmh} km/h`],
    s.durationMin && ['Time', formatMinutes(s.durationMin)],
    s.elevationM && ['Elev gain', `${s.elevationM} m`],
    exercises.length > 0 && ['Exercises', exercises.length],
    volume > 0 && ['Volume', `${Math.round(volume).toLocaleString('en')} kg`],
    prs > 0 && ['PRs', prs],
  ].filter(Boolean)

  if (!stats.length && !exercises.length) return null

  const shown = open ? exercises : exercises.slice(0, PREVIEW)
  const hidden = exercises.length - PREVIEW
  const fastest = splits.length ? Math.min(...splits.map(x => x.sec)) : null
  const canToggle = !expanded && (hidden > 0 || splits.length > 0)

  return (
    <View style={{ gap: space[3] }}>
      <View style={st.stats}>
        {stats.map(([l, v], i) => (
          <View key={l} style={[st.stat, i > 0 && st.divider]}>
            <Text variant="dim">{l}</Text>
            <Text weight="semibold" style={{ fontSize: fs.lg }}>{v}</Text>
          </View>
        ))}
      </View>

      {exercises.length > 0 && (
        <View style={st.list}>
          {shown.map(ex => (
            <Row key={ex.name} gap={2}>
              <Text variant="small" numberOfLines={1} style={{ flex: 1, minWidth: 0 }}>{ex.name}</Text>
              {ex.pr && <Text variant="dim" weight="bold" color={colors.accentInk} style={st.pr}>PR</Text>}
              <Text variant="dim" color={colors.textMuted}>
                {ex.sets} × {ex.reps}{ex.weightKg ? ` · ${ex.weightKg} kg` : ''}
              </Text>
            </Row>
          ))}
        </View>
      )}

      {open && splits.length > 0 && (
        <View style={st.list}>
          {splits.map(x => (
            <Row key={x.km} gap={2}>
              <Text variant="dim" style={{ width: 40 }}>km {x.km}</Text>
              <View style={st.track}>
                {/* ponytail: bar length ∝ speed vs the fastest split. Upgrade: real chart (journal §6.8). */}
                <View style={[st.bar, x.sec === fastest && { backgroundColor: colors.accent }, { width: `${Math.round((fastest / x.sec) * 100)}%` }]} />
              </View>
              <Text variant="dim" color={x.sec === fastest ? colors.text : colors.textMuted}>{x.pace}</Text>
            </Row>
          ))}
        </View>
      )}

      {canToggle && (
        <Pressable style={st.toggle} onPress={() => setOpen(!open)} accessibilityRole="button" accessibilityState={{ expanded: open }}>
          <Text variant="dim" color={colors.textMuted}>
            {open ? 'Show less' : hidden > 0 ? `Show ${hidden} more` : `Show ${splits.length} splits`}
          </Text>
          <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={14} color={colors.textMuted} />
        </Pressable>
      )}
    </View>
  )
}

const st = StyleSheet.create({
  stats: { flexDirection: 'row', flexWrap: 'wrap', rowGap: space[3] },
  stat: { gap: 2, paddingRight: space[4] },
  divider: { paddingLeft: space[4], borderLeftWidth: StyleSheet.hairlineWidth, borderLeftColor: colors.borderStrong },
  list: { gap: space[2], paddingTop: space[3], borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.border },
  pr: { fontSize: 10, letterSpacing: 0.5, backgroundColor: colors.accent, paddingVertical: 1, paddingHorizontal: 5, borderRadius: 4, overflow: 'hidden' },
  track: { flex: 1, height: 4, backgroundColor: colors.surface2, borderRadius: radius.pill, overflow: 'hidden' },
  bar: { height: '100%', backgroundColor: colors.textDim, borderRadius: radius.pill },
  toggle: { flexDirection: 'row', alignItems: 'center', gap: space[1], alignSelf: 'flex-start', minHeight: 32, marginVertical: -space[2] },
})
