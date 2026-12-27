// Dates travel as 'YYYY-MM-DD' strings (local day). Always parse at local midnight.
export const ymd = d =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

export const parseYmd = s => new Date(`${s}T00:00`)

export function addDays(d, n) {
  const out = new Date(d)
  out.setDate(out.getDate() + n)
  return out
}

/** Monday of the week containing `d`. */
export const mondayOf = d => addDays(d, -((d.getDay() + 6) % 7))

/** How long ago an ISO instant was, in the largest whole unit: { unit: 'now' | 'min' | 'hour' | 'day', n }. Future = now. */
export function since(iso, now = Date.now()) {
  const min = Math.floor((now - Date.parse(iso)) / 60000)
  if (min < 1) return { unit: 'now', n: 0 }
  if (min < 60) return { unit: 'min', n: min }
  if (min < 1440) return { unit: 'hour', n: Math.floor(min / 60) }
  return { unit: 'day', n: Math.floor(min / 1440) }
}

export const isYmd = s => /^\d{4}-\d{2}-\d{2}$/.test(s)
