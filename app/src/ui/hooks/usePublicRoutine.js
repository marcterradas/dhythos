import { useCallback, useState } from 'react'
import { router } from 'expo-router'
import { api } from '@/api'
import { clock } from 'shared/domain/session'
import { useLoad } from '@/ui/hooks/useLoad'
import { useToast } from '@/ui/hooks/useToast'
import { getLocale, useT } from '@/ui/i18n'

const num = (n, digits = 0) =>
  n.toLocaleString(getLocale(), { minimumFractionDigits: digits, maximumFractionDigits: digits })

/**
 * A published routine (Explore › Workouts, brief §5.3): read it, save a personal copy to the Journal,
 * rate it 1–5 stars (usefulness; separate from review votes). Saved already → "Open in Journal",
 * another copy only on purpose.
 */
export function usePublicRoutine(id) {
  const t = useT()
  const { data, error, reload } = useLoad(
    useCallback(() => api.getPublicRoutine(id).then(routine => ({ routine })), [id]),
  )
  const [busy, setBusy] = useState(false)
  const [toast, showToast] = useToast()

  if (!data) return { loading: true, error, retry: reload }
  const r = data.routine
  if (!r) return { missing: true }

  const run = async (fn, done) => {
    setBusy(true)
    try {
      await fn()
      showToast(done)
      reload()
    } catch {
      showToast(t('common.retryError'))
    } finally {
      setBusy(false)
    }
  }

  return {
    title: r.title,
    sport: r.sport,
    creator: { ...r.creator, href: `/u/${r.creator.username}` },
    stats: [
      [t('stat.time'), t('count.minutes', { count: r.durationMin })],
      [t('stat.exercises'), String(r.exercises.length)],
      [t('public.level'), r.level],
      [t('public.rating'), `★ ${num(r.rating, 1)}`],
    ],
    meta: [
      t('public.saves', { count: num(r.saves) }),
      t('public.ratings', { count: num(r.ratings) }),
      r.daysPerWeek && t('public.perWeek', { count: r.daysPerWeek }),
    ]
      .filter(Boolean)
      .join(' · '),
    description: r.description,
    equipment: r.equipment.length ? r.equipment.join(' · ') : t('public.noEquipment'),
    lines: r.exercises.map((x, i) => ({
      key: `${i}`,
      n: i + 1,
      name: x.name,
      target: [t('count.sets', { count: x.sets }), x.reps && x.reps !== '—' ? x.reps : null]
        .filter(Boolean)
        .join(' × '),
      rest: x.restSec ? t('card.rest', { time: clock(x.restSec * 1000) }) : null,
    })),
    saved: !!r.savedAs,
    savedText: t('public.savedText'),
    openHref: r.savedAs && `/routine/${r.savedAs}`,
    busy,
    save: () => run(() => api.saveToJournal(r.id), t('public.savedToast')),
    stars: [1, 2, 3, 4, 5].map(n => ({
      n,
      icon: (r.myRating ?? 0) >= n ? 'star' : 'star-outline',
      tone: (r.myRating ?? 0) >= n ? 'warning' : 'dim',
      label: t('count.stars', { count: n }),
      onPress: () => run(() => api.rateRoutine(r.id, n), t('public.rated', { stars: t('count.stars', { count: n }) })),
    })),
    ratingText: r.myRating
      ? t('public.youRated', { stars: t('count.stars', { count: r.myRating }) })
      : t('public.howUseful'),
    toast,
    back: () => (router.canGoBack() ? router.back() : router.replace('/explore')),
  }
}
