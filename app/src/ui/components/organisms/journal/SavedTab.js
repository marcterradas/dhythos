import { StyleSheet, View } from 'react-native'
import Button from '@/ui/components/atoms/Button'
import Row from '@/ui/components/atoms/Row'
import SportIcon from '@/ui/components/atoms/SportIcon'
import Text from '@/ui/components/atoms/Text'
import EmptyState from '@/ui/components/molecules/EmptyState'
import ExerciseTable from '@/ui/components/molecules/ExerciseTable'
import StatRow from '@/ui/components/molecules/StatRow'
import UserLink from '@/ui/components/molecules/UserLink'
import { formatMinutes } from 'shared/domain/journal'
import { colors, fs, space } from '@/ui/theme'

// Saved routines, each fully visible (numbers + exercise table) and ready to start. Props: saved, onStart(id), onRemove(id)
export default function SavedTab({ saved, onStart, onRemove }) {
  if (!saved.length) {
    return <EmptyState icon="bookmark-outline" title="Nothing saved yet" description="Save a workout from another athlete's profile and it lands here." />
  }

  return saved.map(savedView).map(w => (
    <View key={w.id} style={[st.item, !w.last && st.sep]}>
      <Row gap={3}>
        <SportIcon sport={w.sport} size="sm" />
        <View style={st.grow}>
          <Text weight="semibold" numberOfLines={1}>{w.title}</Text>
          <Text variant="dim">
            from <UserLink user={w.from} style={st.from}>{w.from.name}</UserLink>{w.savedLabel}
          </Text>
        </View>
      </Row>
      <StatRow stats={w.stats} />
      <ExerciseTable exercises={w.exercises} />
      <Row gap={2}>
        <Button size="sm" onPress={() => onStart(w.id)}>Start</Button>
        <Button size="sm" variant="ghost" onPress={() => onRemove(w.id)}>Remove</Button>
      </Row>
    </View>
  ))
}

const savedView = (w, i, all) => ({
  ...w,
  last: i === all.length - 1,
  savedLabel: ` · saved ${w.savedAt.toLowerCase()}`,
  stats: [w.durationMin && ['Time', formatMinutes(w.durationMin)], ['Exercises', w.exercises.length]],
})

const st = StyleSheet.create({
  grow: { flex: 1, minWidth: 0 },
  from: { color: colors.textMuted, fontSize: fs.xs },
  item: { gap: space[3], paddingVertical: space[5] },
  sep: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.borderStrong },
})
