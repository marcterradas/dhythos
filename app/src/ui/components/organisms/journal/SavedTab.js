import { StyleSheet, View } from 'react-native'
import { router } from 'expo-router'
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

// Saved routines, each fully visible (numbers + exercise table) and ready to start. Props: saved, onRemove(id)
export default function SavedTab({ saved, onRemove }) {
  if (!saved.length) {
    return <EmptyState icon="bookmark-outline" title="Nothing saved yet" description="Save a workout from another athlete's profile and it lands here." />
  }

  return saved.map((w, i) => (
    <View key={w.id} style={[st.item, i < saved.length - 1 && st.sep]}>
      <Row gap={3}>
        <SportIcon sport={w.sport} size="sm" />
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text weight="semibold" numberOfLines={1}>{w.title}</Text>
          <Text variant="dim">
            from <UserLink user={w.from} style={{ color: colors.textMuted, fontSize: fs.xs }}>{w.from.name}</UserLink> · saved {w.savedAt.toLowerCase()}
          </Text>
        </View>
      </Row>
      <StatRow stats={[w.durationMin && ['Time', formatMinutes(w.durationMin)], ['Exercises', w.exercises.length]]} />
      <ExerciseTable exercises={w.exercises} />
      <Row gap={2}>
        <Button size="sm" onPress={() => router.push('/workout')}>Start</Button>
        <Button size="sm" variant="ghost" onPress={() => onRemove(w.id)}>Remove</Button>
      </Row>
    </View>
  ))
}

const st = StyleSheet.create({
  item: { gap: space[3], paddingVertical: space[5] },
  sep: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.borderStrong },
})
