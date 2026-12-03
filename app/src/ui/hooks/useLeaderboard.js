import { useState } from 'react'
import { TIERS, needsReview, tierFromDots } from 'shared/domain/ranking'
import { colors } from '@/ui/theme'

const n = x => x.toLocaleString()
const delta = d => ({
  text: d > 0 ? `▲${d}` : d < 0 ? `▼${-d}` : '–',
  color: d > 0 ? colors.success : d < 0 ? colors.danger : colors.textDim,
})

// Leaderboard: Friends ⇄ Global scope, podium (2nd · 1st · 3rd), the rest, your own row, tier legend.
export function useLeaderboard(friendsBoard, globalBoard) {
  const [scope, setScope] = useState('friends')
  const [infoOpen, setInfoOpen] = useState(false)
  const rows = scope === 'friends' ? friendsBoard : globalBoard.top
  const me = globalBoard.me
  const podium = rows.slice(0, 3)
  return {
    scopes: [['friends', 'Friends'], ['global', 'Global']].map(([id, label]) => ({ id, label, active: scope === id, onPress: () => setScope(id) })),
    podium: [podium[1], podium[0], podium[2]].filter(Boolean).map(u => {
      const t = tierFromDots(u.dots)
      const first = u === podium[0]
      return { ...u, first, pos: podium.indexOf(u) + 1, name: u.me ? 'You' : u.name.split(' ')[0], pts: `${n(u.points)} pts`, tier: `${t.label} ${t.division}`, tierColor: t.color }
    }),
    rest: rows.slice(3).map((u, i) => ({
      ...u, pos: i + 4, name: u.me ? 'You' : u.name, icon: tierFromDots(u.dots).icon, meta: ` · ${u.streak}d streak`, pts: n(u.points), delta: delta(u.delta),
    })),
    me: scope === 'global' && {
      ...me, pos: n(me.rank), icon: tierFromDots(me.dots).icon, pts: n(me.points), delta: delta(me.delta),
      meta: `top ${Math.ceil((me.rank / globalBoard.totalAthletes) * 100)}% of ${n(globalBoard.totalAthletes)} athletes`,
    },
    tiers: TIERS.map(t => ({ ...t, video: needsReview(t.id), min: `${t.min}+`, border: t.color + '59', bg: t.color + '14' })),
    infoOpen,
    openInfo: () => setInfoOpen(true),
    closeInfo: () => setInfoOpen(false),
  }
}
