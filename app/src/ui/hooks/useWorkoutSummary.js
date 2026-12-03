import { externalVolumeKg, formatMinutes, workoutKind } from 'shared/domain/journal'
import { colors } from '@/ui/theme'
import { kg } from '@/ui/format'

/**
 * Post workout block, display-ready. Strength: stats + every exercise. Cardio: stats + every split.
 * Only real logged fields: missing ones are skipped (never 0), volume only from loaded sets.
 * Split bar length ∝ speed vs the fastest split (ponytail: upgrade to a real chart, journal §6.8).
 */
export function workoutSummary(post) {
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
          s.distanceKm && ['Distance', `${s.distanceKm.toFixed(1)} km`],
          s.paceMinKm && ['Pace', `${s.paceMinKm} /km`],
          s.avgKmh && ['Avg speed', `${s.avgKmh} km/h`],
          s.durationMin && ['Time', formatMinutes(s.durationMin)],
          s.elevationM && ['Elev gain', `${s.elevationM} m`],
        ]
      : [
          s.durationMin && ['Time', formatMinutes(s.durationMin)],
          exercises.length > 0 && ['Exercises', exercises.length],
          volume > 0 && ['Volume', kg(volume)],
          prs > 0 && ['PRs', prs],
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
export const useWorkoutSummary = workoutSummary
