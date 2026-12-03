// Display formatting shared by components (UI only, no business rules).

/** A set as the athlete reads it: "100 × 5", "+15 × 8", "BW × 10", "−20 × 6", "60s", "5000 m"; null if empty. */
export function setLabel(s, mode) {
  if (!s) return null
  if (mode === 'timed') return s.durationSec != null ? `${s.durationSec}s` : null
  if (mode === 'distance') return s.distanceM != null ? `${s.distanceM} m` : null
  if (s.reps == null) return null
  const load = {
    loaded: s.externalLoadKg,
    weighted_bw: s.externalLoadKg ? `+${s.externalLoadKg}` : 'BW',
    bodyweight: 'BW',
    assisted: s.assistanceKg ? `−${s.assistanceKg}` : 'BW',
  }[mode]
  return `${load ?? '—'} × ${s.reps}`
}

export const MODE_LABEL = { loaded: 'Weight', weighted_bw: 'Added weight', bodyweight: 'Bodyweight', assisted: 'Assisted', timed: 'Timed', distance: 'Distance' }

export const kg = n => `${Math.round(n).toLocaleString()} kg`
export const signed = (n, unit = '') => `${n >= 0 ? '+' : '−'}${Math.abs(Math.round(n)).toLocaleString()}${unit}`
export const longDate = d => new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' }).format(d)
export const fullDate = d => new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'short', day: 'numeric' }).format(d)
