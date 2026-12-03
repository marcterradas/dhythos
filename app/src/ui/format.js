// Display formatting shared by components (UI only, no business rules).
import { getLocale, t } from '@/ui/i18n'
import { WEEKDAYS } from 'shared/domain/catalog'

/** A set as the athlete reads it: "100 × 5", "+15 × 8", "BW × 10", "−20 × 6", "60s", "5000 m"; null if empty. */
export function setLabel(s, mode) {
  if (!s) return null
  if (mode === 'timed') return s.durationSec != null ? `${s.durationSec}s` : null
  if (mode === 'distance') return s.distanceM != null ? `${s.distanceM} m` : null
  if (s.reps == null) return null
  const bw = t('table.bodyweight')
  const load = {
    loaded: s.externalLoadKg,
    weighted_bw: s.externalLoadKg ? `+${s.externalLoadKg}` : bw,
    bodyweight: bw,
    assisted: s.assistanceKg ? `−${s.assistanceKg}` : bw,
  }[mode]
  return `${load ?? '—'} × ${s.reps}`
}

/** Set column header; weighted bodyweight says "+Kg" so added load is never read as total load. */
export const colLabel = (field, mode) =>
  t(field === 'externalLoadKg' && mode === 'weighted_bw' ? 'col.addedKg' : `col.${field}`)

export const MODES_ORDER = ['loaded', 'weighted_bw', 'bodyweight', 'assisted', 'timed', 'distance']
export const modeLabel = mode => t(`mode.${mode}`)

export const kg = n => `${Math.round(n).toLocaleString(getLocale())} kg`
export const signed = (n, unit = '') =>
  `${n >= 0 ? '+' : '−'}${Math.abs(Math.round(n)).toLocaleString(getLocale())}${unit}`
export const longDate = d =>
  new Intl.DateTimeFormat(getLocale(), { weekday: 'short', month: 'short', day: 'numeric' }).format(d)
/** Weekday id ('mon'…) → localized name; 2024-01-01 is a Monday. */
export const weekdayName = (id, weekday = 'long') =>
  new Intl.DateTimeFormat(getLocale(), { weekday }).format(new Date(2024, 0, 1 + WEEKDAYS.findIndex(w => w.id === id)))
export const fullDate = d =>
  new Intl.DateTimeFormat(getLocale(), { weekday: 'long', month: 'short', day: 'numeric' }).format(d)

/** Elapsed seconds → "25:00" or "1:02:30" (not locale-dependent). */
export function duration(sec) {
  const h = Math.floor(sec / 3600),
    m = Math.floor((sec % 3600) / 60),
    s = sec % 60
  const pad = n => String(n).padStart(2, '0')
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`
}
/** A Rankeds mark: "47.5 kg" (strength) or "25:00" (cardio). */
export const markValue = (event, v) => (event.kind === 'strength' ? `${v.toLocaleString(getLocale())} kg` : duration(v))
export const shortDate = ymd =>
  new Intl.DateTimeFormat(getLocale(), { month: 'short', day: 'numeric', year: 'numeric' }).format(
    new Date(`${ymd}T12:00:00`),
  )
/** How far to the next threshold: "2.5 kg" or "0:25 faster". */
export const gapValue = (event, gap) =>
  event.kind === 'strength' ? `${gap.toLocaleString(getLocale())} kg` : t('rank.faster', { gap: duration(gap) })
