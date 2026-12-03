import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import Badge from '@/ui/components/atoms/Badge'
import Card from '@/ui/components/atoms/Card'
import Chip from '@/ui/components/atoms/Chip'
import Row from '@/ui/components/atoms/Row'
import Text from '@/ui/components/atoms/Text'
import Icon from '@/ui/components/atoms/Icon'
import EmptyState from '@/ui/components/molecules/EmptyState'
import ReviewCard from '@/ui/components/organisms/ReviewCard'
import { REVIEW_TIER, TIERS } from 'shared/domain/ranking'
import { reviewerBadgeFor } from 'shared/domain/reviews'
import { colors, radius, space } from '@/ui/theme'

const reviewTier = TIERS.find(t => t.id === REVIEW_TIER)

// `queue` = every submission with `myVote`, `stats` = reviewer stats, `onVote(id, verdict)` from the screen.
export default function ReviewQueue({ queue: submissions, stats, onVote }) {
  const [filter, setFilter] = useState('all')
  // Cards voted here stay visible with their "vote recorded" line; earlier votes drop out.
  const [votedNow, setVotedNow] = useState(() => new Set())
  const all = submissions.filter(s => !s.myVote || votedNow.has(s.id))
  const badge = reviewerBadgeFor(stats.reviewed)
  const followingCount = all.filter(s => s.athlete.followed).length
  const queue = filter === 'following' ? all.filter(s => s.athlete.followed) : all

  return (
    <View style={{ gap: space[4] }}>
      {/* Reward for contributing: the badge ladder, driven by lifetime reviews. */}
      <Card>
        <Row gap={3}>
          <Icon name={badge.earned?.icon ?? 'search-outline'} size={28} color={badge.earned ? colors.accent : colors.textDim} />
          <View style={{ flex: 1 }}>
            <Text weight="semibold">{badge.earned?.label ?? 'Not a reviewer yet'}</Text>
            <Text variant="dim" weight="medium">
              {stats.reviewed.toLocaleString()} lifts reviewed · {Math.round(stats.agreementRate * 100)}% agreement
            </Text>
          </View>
          <Text weight="bold" style={styles.nums}>
            #{stats.rank.toLocaleString()}
            <Text variant="dim" weight="medium"> of {stats.totalReviewers.toLocaleString()}</Text>
          </Text>
        </Row>

        {!!badge.next && (
          <View style={{ gap: space[1] }}>
            <View style={styles.track}><View style={[styles.bar, { width: `${badge.progress * 100}%` }]} /></View>
            <Text variant="dim" weight="medium">{badge.toNext} more to {badge.next.label}</Text>
          </View>
        )}

        <Row wrap>
          {badge.all.map(b => (
            <View key={b.id} style={!b.earned && { opacity: 0.55 }}>
              <Badge tone={b.earned ? 'accent' : 'neutral'} icon={b.icon}>{b.label}</Badge>
            </View>
          ))}
        </Row>
      </Card>

      <Text variant="muted">
        {reviewTier.label} and above must film their scoring lifts. The community votes;
        a lift only counts toward a rank once it passes.
      </Text>

      <Row>
        <Chip active={filter === 'all'} onPress={() => setFilter('all')}>All ({all.length})</Chip>
        <Chip active={filter === 'following'} onPress={() => setFilter('following')}>Following ({followingCount})</Chip>
      </Row>

      {queue.length ? (
        <View style={{ gap: space[4] }}>
          {queue.map(s => (
            <ReviewCard
              key={s.id}
              sub={s}
              reason={s.athlete.followed ? `You follow ${s.athlete.name}` : ''}
              onVote={(id, verdict) => { setVotedNow(v => new Set(v).add(id)); onVote(id, verdict) }}
            />
          ))}
        </View>
      ) : (
        <EmptyState icon="checkmark-done-outline" title="Queue clear" description="No lifts waiting on your vote. New submissions land here as they come in." />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  nums: { fontVariant: ['tabular-nums'] },
  track: { height: 4, borderRadius: radius.pill, backgroundColor: colors.surface2, overflow: 'hidden' },
  bar: { height: '100%', backgroundColor: colors.accent, borderRadius: radius.pill },
})
