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

/** Elapsed seconds → "25:00" or "1:02:30" (not locale-dependent). */
export function duration(sec) {
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60
  const pad = n => String(n).padStart(2, '0')
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`
}
/** A Rankeds mark: "47.5 kg" (strength) or "25:00" (cardio). */
export const markValue = (event, v) => (event.kind === 'strength' ? `${v.toLocaleString()} kg` : duration(v))
export const shortDate = ymd => new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(`${ymd}T12:00:00`))
/** Mark status → [label, Badge tone] (brief §7.8). Official ones say how they were verified. */
export const MARK_STATUS = {
  approved: ['Video verified', 'success'], 'accepted-self': ['Self-reported', 'neutral'], 'accepted-gps': ['GPS-checked', 'success'],
  draft: ['Draft', 'neutral'], 'pending-video': ['Pending video', 'warning'], submitted: ['Submitted', 'warning'],
  'under-review': ['Under review', 'warning'], 'appeal-pending': ['Appeal pending', 'warning'], 'gps-check': ['GPS check', 'warning'],
  flagged: ['Flagged', 'warning'], rejected: ['Rejected', 'danger'], disputed: ['Disputed', 'danger'], withdrawn: ['Withdrawn', 'neutral'],
}
/** How far to the next threshold: "2.5 kg" or "0:25 faster". */
export const gapValue = (event, gap) => (event.kind === 'strength' ? `${gap.toLocaleString()} kg` : `${duration(gap)} faster`)
