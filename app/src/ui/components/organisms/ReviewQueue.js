import { StyleSheet, View } from 'react-native'
import Badge from '@/ui/components/atoms/Badge'
import Card from '@/ui/components/atoms/Card'
import Chip from '@/ui/components/atoms/Chip'
import Row from '@/ui/components/atoms/Row'
import Text from '@/ui/components/atoms/Text'
import Icon from '@/ui/components/atoms/Icon'
import EmptyState from '@/ui/components/molecules/EmptyState'
import ReviewCard from '@/ui/components/organisms/ReviewCard'
import { useReviewQueue } from '@/ui/hooks/useReviewQueue'
import { colors, radius, space } from '@/ui/theme'

// Community validation queue (brief §5.5). `queue` = submissions with `myVote`, `stats` = reviewer stats, `onVote(id, verdict)`.
export default function ReviewQueue({ queue, stats, onVote }) {
  const r = useReviewQueue(queue, stats, onVote)
  return (
    <View style={{ gap: space[4] }}>
      <Card>
        <Row gap={3}>
          <Icon name={r.badge.icon} size={28} color={r.badge.color} />
          <View style={styles.grow}>
            <Text weight="semibold">{r.badge.label}</Text>
            <Text variant="dim" weight="medium">{r.badge.stats}</Text>
          </View>
          <Text weight="bold">{r.badge.rank}<Text variant="dim" weight="medium">{r.badge.of}</Text></Text>
        </Row>
        {!!r.badge.next && (
          <View style={{ gap: space[1] }}>
            <View style={styles.track}><View style={[styles.bar, { width: r.badge.next.width }]} /></View>
            <Text variant="dim" weight="medium">{r.badge.next.text}</Text>
          </View>
        )}
        <Row wrap>
          {r.badge.all.map(b => (
            <View key={b.id} style={!b.earned && styles.locked}>
              <Badge tone={b.earned ? 'accent' : 'neutral'} icon={b.icon}>{b.label}</Badge>
            </View>
          ))}
        </Row>
      </Card>

      <Text variant="muted">{r.intro}</Text>

      <Row>
        {r.filters.map(f => <Chip key={f.id} size="sm" active={f.active} onPress={f.onPress}>{f.label}</Chip>)}
      </Row>

      {r.cards.map(c => <ReviewCard key={c.sub.id} sub={c.sub} reason={c.reason} onVote={r.vote} />)}
      {!r.cards.length && <EmptyState icon="checkmark-done-outline" title="Queue clear" description="No lifts waiting on your vote. New submissions land here as they come in." />}
    </View>
  )
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  locked: { opacity: 0.55 },
  track: { height: 4, borderRadius: radius.pill, backgroundColor: colors.surface2, overflow: 'hidden' },
  bar: { height: '100%', backgroundColor: colors.accent, borderRadius: radius.pill },
})
