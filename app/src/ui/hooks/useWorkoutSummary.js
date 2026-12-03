import { externalVolumeKg, formatMinutes, workoutKind } from 'shared/domain/journal'
import { useColors } from '@/ui/theme'
import { kg } from '@/ui/format'
import { useT } from '@/ui/i18n'

/**
 * Post workout block, display-ready. Strength: stats + every exercise. Cardio: stats + every split.
 * Only real logged fields: missing ones are skipped (never 0), volume only from loaded sets.
 * Split bar length ∝ speed vs the fastest split (ponytail: upgrade to a real chart, journal §6.8).
 */
export function workoutSummary(post, t, colors) {
  const s = post.stats ?? {}
  const exercises = post.exercises ?? []
  const cardio = workoutKind(post.sport) === 'cardio'
  const prs = exercises.filter(e => e.pr).length
  const volume = externalVolumeKg(exercises)
  const fastest = Math.min(...(post.splits ?? []).map(x => x.sec))
  return {
    cardio,
    exercises: cardio ? [] : exercises,
    stats: cardio
      ? [
          s.distanceKm && [t('stat.distance'), `${s.distanceKm.toFixed(1)} km`],
          s.paceMinKm && [t('stat.pace'), `${s.paceMinKm} /km`],
          s.avgKmh && [t('stat.avgSpeed'), `${s.avgKmh} km/h`],
          s.durationMin && [t('stat.time'), formatMinutes(s.durationMin)],
          s.elevationM && [t('stat.elevGain'), `${s.elevationM} m`],
        ]
      : [
          s.durationMin && [t('stat.time'), formatMinutes(s.durationMin)],
          exercises.length > 0 && [t('stat.exercises'), exercises.length],
          volume > 0 && [t('stat.volume'), kg(volume)],
          prs > 0 && [t('stat.prs'), prs],
        ],
    splits: cardio
      ? (post.splits ?? []).map(x => {
          const best = x.sec === fastest
          return {
            key: x.km,
            km: x.km,
            pace: x.pace,
            tone: best ? 'default' : 'muted',
            barColor: best ? colors.accent : colors.textDim,
            width: `${Math.round((fastest / x.sec) * 100)}%`,
          }
        })
      : [],
  }
}

// ponytail: plain function, no memo; a post renders a handful of rows.
export function useWorkoutSummary(post) {
  return workoutSummary(post, useT(), useColors())
}
