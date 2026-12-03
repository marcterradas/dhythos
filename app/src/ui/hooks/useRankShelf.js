import { athleteRanks, tierIndex } from 'shared/domain/rankeds'
import { markValue } from '@/ui/format'
import { t } from '@/ui/i18n'

/**
 * Top-3 Rankeds ranks of one athlete for a profile (brief §7.11): same entries and calculation as the boards.
 * → { ranks: [{ id, tier, tierLabel, event, value, href }], bestTier (index, -1 = unranked), emptyText }
 */
export function rankShelf(boardEntries, athleteId, mine) {
  const ranks = athleteRanks(boardEntries, athleteId)
  return {
    ranks: ranks.map(r => ({
      id: r.event.id,
      tier: r.tier.id,
      tierLabel: t(`tier.${r.tier.id}`),
      event: r.event.label,
      value: markValue(r.event, r.entry.value),
      href: `/rankeds/${r.event.id}`,
    })),
    bestTier: ranks.length ? tierIndex(ranks[0].tier.id) : -1,
    emptyText: t(mine ? 'shelf.emptyMine' : 'shelf.empty'),
    title: t('nav.rankeds'),
    action: t('shelf.leaderboards'),
  }
}
