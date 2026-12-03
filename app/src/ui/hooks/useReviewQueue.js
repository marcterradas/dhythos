import { useState } from 'react'
import { REVIEW_TIER, TIERS } from 'shared/domain/ranking'
import { reviewerBadgeFor } from 'shared/domain/reviews'
import { colors } from '@/ui/theme'

const reviewTier = TIERS.find(t => t.id === REVIEW_TIER)

// Review queue: reviewer badge ladder + All / Following filter. Cards voted on here stay visible with their
// "vote recorded" line; earlier votes drop out.
export function useReviewQueue(submissions, stats, onVote) {
  const [filter, setFilter] = useState('all')
  const [votedNow, setVotedNow] = useState(() => new Set())
  const all = submissions.filter(s => !s.myVote || votedNow.has(s.id))
  const following = all.filter(s => s.athlete.followed)
  const badge = reviewerBadgeFor(stats.reviewed)
  const queue = filter === 'following' ? following : all
  return {
    badge: {
      icon: badge.earned?.icon ?? 'search-outline',
      color: badge.earned ? colors.accent : colors.textDim,
      label: badge.earned?.label ?? 'Not a reviewer yet',
      stats: `${stats.reviewed.toLocaleString()} lifts reviewed · ${Math.round(stats.agreementRate * 100)}% agreement`,
      rank: `#${stats.rank.toLocaleString()}`,
      of: ` of ${stats.totalReviewers.toLocaleString()}`,
      next: badge.next && { width: `${badge.progress * 100}%`, text: `${badge.toNext} more to ${badge.next.label}` },
      all: badge.all,
    },
    intro: `${reviewTier.label} and above must film their scoring lifts. The community votes; a lift only counts toward a rank once it passes.`,
    filters: [['all', `All (${all.length})`], ['following', `Following (${following.length})`]]
      .map(([id, label]) => ({ id, label, active: filter === id, onPress: () => setFilter(id) })),
    cards: queue.map(s => ({ sub: s, reason: s.athlete.followed ? `You follow ${s.athlete.name}` : '' })),
    vote: (id, verdict) => {
      setVotedNow(v => new Set(v).add(id))
      onVote(id, verdict)
    },
  }
}
