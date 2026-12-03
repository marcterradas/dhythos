import { useCallback, useState } from 'react'
import { router } from 'expo-router'
import { api } from '@/api'
import { clock } from 'shared/domain/session'
import { useLoad } from '@/ui/hooks/useLoad'
import { useToast } from '@/ui/hooks/useToast'

const num = (n, digits = 0) =>
  n.toLocaleString(undefined, { minimumFractionDigits: digits, maximumFractionDigits: digits })
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`

/**
 * A published routine (Explore › Workouts, brief §5.3): read it, save a personal copy to the Journal,
 * rate it 1–5 stars (usefulness; separate from review votes). Saved already → "Open in Journal",
 * another copy only on purpose.
 */
export function usePublicRoutine(id) {
  const { data, reload } = useLoad(useCallback(() => api.getPublicRoutine(id).then(routine => ({ routine })), [id]))
  const [busy, setBusy] = useState(false)
  const [toast, showToast] = useToast()

  if (!data) return { loading: true }
  const r = data.routine
  if (!r) return { missing: true }

  const run = async (fn, done) => {
    setBusy(true)
    try {
      await fn()
      showToast(done)
      reload()
    } catch {
      showToast('Something went wrong. Try again.')
    } finally {
      setBusy(false)
    }
  }

  return {
    title: r.title,
    sport: r.sport,
    creator: { ...r.creator, href: `/u/${r.creator.username}` },
    stats: [
      ['Time', `${r.durationMin} min`],
      ['Exercises', String(r.exercises.length)],
      ['Level', r.level],
      ['Rating', `★ ${num(r.rating, 1)}`],
    ],
    meta: [`${num(r.saves)} saves`, `${num(r.ratings)} ratings`, r.daysPerWeek && `${r.daysPerWeek}× a week`]
      .filter(Boolean)
      .join(' · '),
    description: r.description,
    equipment: r.equipment.length ? r.equipment.join(' · ') : 'No equipment',
    lines: r.exercises.map((x, i) => ({
      key: `${i}`,
      n: i + 1,
      name: x.name,
      target: [plural(x.sets, 'set'), x.reps && x.reps !== '—' ? x.reps : null].filter(Boolean).join(' × '),
      rest: x.restSec ? `Rest ${clock(x.restSec * 1000)}` : null,
    })),
    saved: !!r.savedAs,
    savedText: 'In your routines. Edit your copy freely; this one stays as published.',
    openHref: r.savedAs && `/routine/${r.savedAs}`,
    busy,
    save: () => run(() => api.saveToJournal(r.id), 'Saved to your routines'),
    stars: [1, 2, 3, 4, 5].map(n => ({
      n,
      icon: (r.myRating ?? 0) >= n ? 'star' : 'star-outline',
      tone: (r.myRating ?? 0) >= n ? 'warning' : 'dim',
      label: plural(n, 'star'),
      onPress: () => run(() => api.rateRoutine(r.id, n), `Rated ${plural(n, 'star')}`),
    })),
    ratingText: r.myRating
      ? `You rated it ${plural(r.myRating, 'star')}. Tap to change.`
      : 'How useful was it? Ratings help others pick.',
    toast,
    back: () => (router.canGoBack() ? router.back() : router.replace('/explore')),
  }
}
