// Rankeds (brief §7): fixed per-event tier thresholds from Appendix A. No points, MMR, seasons or overall rank:
// every event has its own tier, computed from the best official mark in its division (+ bodyweight category).
// Pure: the app previews potential tiers with these, the api re-runs them on submission.
import { CARDIO_CSV, STANDARDS_VERSION, STRENGTH_CSV } from 'shared/domain/standards'

export { STANDARDS_VERSION }

/** Ascending prestige. Initiate = eligible mark below Bronze (no own threshold); no mark = UNRANKED. */
export const TIERS = [
  { id: 'initiate', label: 'Initiate' },
  { id: 'bronze', label: 'Bronze' },
  { id: 'silver', label: 'Silver' },
  { id: 'gold', label: 'Gold' },
  { id: 'diamond', label: 'Diamond' },
  { id: 'titan', label: 'Titan' },
]
export const UNRANKED = { id: 'unranked', label: 'Unranked' }
const THRESHOLD_TIERS = TIERS.slice(1)
export const tierIndex = id => TIERS.findIndex(t => t.id === id)
export const tierOf = id => TIERS.find(t => t.id === id) ?? UNRANKED

export const DIVISIONS = ['Male', 'Female']

export const DISCIPLINES = [
  { id: 'streetlifting', label: 'Streetlifting', sport: 'strength' },
  { id: 'powerlifting', label: 'Powerlifting', sport: 'strength' },
  { id: 'strongman', label: 'Strongman', sport: 'strength' },
  { id: 'running', label: 'Running', sport: 'running' },
  { id: 'cycling', label: 'Cycling', sport: 'cycling' },
]

/** 21 events, Appendix A.1 order. kind strength = kg, higher wins; cardio = seconds, lower wins. */
export const EVENTS = [
  ['weighted-pull-up', 'streetlifting', 'Weighted Pull-up'],
  ['weighted-dip', 'streetlifting', 'Weighted Dip'],
  ['weighted-muscle-up', 'streetlifting', 'Weighted Muscle-up'],
  ['bench-press', 'powerlifting', 'Bench Press'],
  ['squat', 'powerlifting', 'Squat'],
  ['deadlift', 'powerlifting', 'Deadlift'],
  ['log-lift', 'strongman', 'Log Lift'],
  ['axle-press', 'strongman', 'Axle Press'],
  ['farmer-carry-20m', 'strongman', 'Farmer Carry — 20 m', 'Protocol pending: 20 m, total load, time cap and equipment definition.'],
  ['atlas-stones', 'strongman', 'Atlas Stones', 'Standard loading height pending.'],
  ['super-yoke-20m', 'strongman', 'Super Yoke — 20 m', 'Protocol pending: 20 m, total load, time cap and equipment definition.'],
  ['run-5k', 'running', '5 km'],
  ['run-10k', 'running', '10 km'],
  ['run-half-marathon', 'running', 'Half Marathon'],
  ['run-marathon', 'running', 'Marathon'],
  ['cycle-10k', 'cycling', '10 km time trial'],
  ['cycle-20k', 'cycling', '20 km time trial'],
  ['cycle-40k', 'cycling', '40 km time trial'],
  ['cycle-60k', 'cycling', '60 km time trial'],
  ['cycle-80k', 'cycling', '80 km time trial'],
  ['cycle-100k', 'cycling', '100 km time trial'],
].map(([id, discipline, label, note]) => ({
  id, discipline, label, note: note ?? null,
  kind: discipline === 'running' || discipline === 'cycling' ? 'cardio' : 'strength',
}))
export const eventOf = id => EVENTS.find(e => e.id === id) ?? null

// ---- Standards (Appendix A → one group per event/division/category, five thresholds) ------------

const rows = csv => csv.trim().split('\n').map(l => l.split(','))
const num = s => (s === 'open' ? null : Number(s))

/** [{ eventId, division, lower, upper (null = open), thresholds: [bronze..titan] }] */
export const GROUPS = [
  ...rows(STRENGTH_CSV).map(([, eventId, division, lo, up, , ...t]) => ({ eventId, division, lower: num(lo), upper: num(up), thresholds: t.map(Number) })),
  ...rows(CARDIO_CSV).map(([, eventId, division, ...t]) => ({ eventId, division, lower: null, upper: null, thresholds: t.map(Number) })),
]

/** Categories of an event/division, lightest first (cardio: one group). */
export const groupsOf = (eventId, division) => GROUPS.filter(g => g.eventId === eventId && g.division === division)

/** Strength: first category whose upper bound (inclusive) holds the bodyweight; lower bound exclusive. No rounding. */
export function groupOf(eventId, division, bodyweightKg) {
  const groups = groupsOf(eventId, division)
  if (eventOf(eventId)?.kind === 'cardio') return groups[0] ?? null
  if (!(bodyweightKg > 0)) return null
  return groups.find(g => bodyweightKg > g.lower && (g.upper == null || bodyweightKg <= g.upper)) ?? null
}

/** ">75–82.5 kg", "≤56 kg", ">110 kg"; null for cardio. */
export function categoryLabel(g) {
  if (!g || g.lower == null) return null
  if (g.upper == null) return `>${g.lower} kg`
  return g.lower === 0 ? `≤${g.upper} kg` : `>${g.lower}–${g.upper} kg`
}

const beats = (kind, value, threshold) => (kind === 'strength' ? value >= threshold : value <= threshold)
const round2 = n => Math.round(n * 100) / 100

const reachedIn = (group, kind, value) => group.thresholds.filter(t => beats(kind, value, t)).length
/** Tier of a value inside a known category group. */
export const tierAt = (group, kind, value) => TIERS[reachedIn(group, kind, value)]

/**
 * Potential tier of a mark (hypothetical; eligibility is a separate check). Equality qualifies.
 * input: { eventId, division, bodyweightKg (strength), value (kg, or elapsed seconds) }
 * → { error } | { tier, group, next: { tier, threshold, gap } | null, thresholds: [{ tier, value, reached }] }
 */
export function potentialTier({ eventId, division, bodyweightKg, value }) {
  const event = eventOf(eventId)
  if (!event) return { error: 'Pick an event.' }
  if (!DIVISIONS.includes(division)) return { error: 'Pick a division.' }
  if (event.kind === 'strength' && !(bodyweightKg > 0 && bodyweightKg < 400)) return { error: 'Enter your bodyweight in kg.' }
  if (event.kind === 'strength' && !(Number.isFinite(value) && value >= 0 && value < 2000)) return { error: 'Enter the load in kg.' }
  if (event.kind === 'cardio' && !(Number.isInteger(value) && value > 0)) return { error: 'Enter the time as h:mm:ss.' }
  const group = groupOf(eventId, division, bodyweightKg)
  if (!group) return { error: 'No category for this bodyweight.' }
  const reached = reachedIn(group, event.kind, value)
  const thresholds = THRESHOLD_TIERS.map((t, i) => ({ tier: t, value: group.thresholds[i], reached: i < reached }))
  const nextThreshold = group.thresholds[reached]
  return {
    tier: TIERS[reached],
    group,
    thresholds,
    next: nextThreshold == null ? null
      : { tier: TIERS[reached + 1], threshold: nextThreshold, gap: round2(Math.abs(nextThreshold - value)) },
  }
}

// ---- Marks ------------------------------------------------------------------------------

/** Statuses that count toward the official rank (brief §7.8). */
export const OFFICIAL = ['approved', 'accepted-self', 'accepted-gps']
export const PENDING = ['pending-video', 'submitted', 'under-review', 'appeal-pending', 'gps-check', 'flagged']

/** Strength potential Diamond/Titan needs video + community review (§7.7). */
export const needsVideo = (event, tierId) => event.kind === 'strength' && tierIndex(tierId) >= tierIndex('diamond')

const better = (kind, a, b) => (kind === 'strength' ? a.value > b.value : a.value < b.value)
const bestOf = (kind, list) => list.reduce((best, m) => (!best || better(kind, m, best) ? m : best), null)
const tierOfMark = (event, m) => potentialTier({ eventId: event.id, division: m.division, bodyweightKg: m.bodyweightKg, value: m.value })

/**
 * Per event: best official mark + its tier, and a pending mark only if it would beat it.
 * A pending mark never counts at any tier; the previous official mark stays official meanwhile.
 * → [{ event, official: { mark, ...potentialTier } | null, pending: same | null }]
 */
export function eventRanks(marks) {
  return EVENTS.map(event => {
    const mine = marks.filter(m => m.eventId === event.id)
    const off = bestOf(event.kind, mine.filter(m => OFFICIAL.includes(m.status)))
    const pend = bestOf(event.kind, mine.filter(m => PENDING.includes(m.status)))
    return {
      event,
      official: off && { mark: off, ...tierOfMark(event, off) },
      pending: pend && (!off || better(event.kind, pend, off)) ? { mark: pend, ...tierOfMark(event, pend) } : null,
    }
  })
}

/** Top official ranks, highest tier first; equal tiers keep the stable event order (never compare kg vs time). */
export const topRanks = (ranks, n = 3) =>
  ranks.filter(r => r.official).sort((a, b) => tierIndex(b.official.tier.id) - tierIndex(a.official.tier.id)).slice(0, n)

// ---- Submission (§7.7) --------------------------------------------------------------------

/** Exercise name → strength event. Order matters: specific names first; variants (incline, Romanian…) never match. */
const EXERCISE_EVENTS = [
  ['weighted-muscle-up', /muscle[ -]?up/],
  ['weighted-pull-up', /^(weighted )?(pull[ -]?ups?|chin[ -]?ups?)$/],
  ['weighted-dip', /^(weighted )?dips?$/],
  ['bench-press', /^(barbell )?bench press$/],
  ['squat', /^(back |barbell )?squats?$/],
  ['deadlift', /^(conventional |sumo )?deadlifts?$/],
  ['log-lift', /^log (lift|press)$/],
  ['axle-press', /^axle press$/],
  ['farmer-carry-20m', /^farmers? (carry|walk)/],
  ['atlas-stones', /^atlas stones?$/],
  ['super-yoke-20m', /^(super )?yoke/],
]
const CARDIO_KM = {
  'run-5k': 5, 'run-10k': 10, 'run-half-marathon': 21.0975, 'run-marathon': 42.195,
  'cycle-10k': 10, 'cycle-20k': 20, 'cycle-40k': 40, 'cycle-60k': 60, 'cycle-80k': 80, 'cycle-100k': 100,
}

/**
 * Results in Journal entries that can become marks: { key, entryId, eventId, value, date, title, provenance }.
 * Strength = heaviest load of an actually completed set (never an estimated 1RM). Cardio = GPS-recorded activity
 * of exactly the event distance with an elapsed time; manual cardio is never eligible.
 */
export function candidates(entries) {
  const out = []
  for (const e of entries) {
    for (const [eventId, re] of EXERCISE_EVENTS) {
      const sets = (e.exercises ?? []).filter(x => re.test(x.name.trim().toLowerCase()))
        .flatMap(x => x.sets).filter(st => st.completed && st.reps >= 1)
      if (!sets.length) continue
      const value = Math.max(...sets.map(st => Number(st.externalLoadKg) || 0))
      out.push({ key: `${e.id}:${eventId}`, entryId: e.id, eventId, value, date: e.date, title: e.title, provenance: 'Heaviest completed set' })
    }
    const sport = e.sport === 'running' ? 'run' : e.sport === 'cycling' ? 'cycle' : null
    const eventId = sport && Object.keys(CARDIO_KM).find(id => id.startsWith(sport) && CARDIO_KM[id] === e.distanceKm)
    if (eventId && e.gps && e.elapsedSec > 0) {
      out.push({ key: `${e.id}:${eventId}`, entryId: e.id, eventId, value: e.elapsedSec, date: e.date, title: e.title, provenance: e.gps === 'synthetic' ? 'Synthetic GPS route (demo)' : 'GPS route' })
    }
  }
  return out
}

/** First status of a new mark: strength Diamond/Titan needs video, cardio always goes through the GPS check. */
export function initialStatus(event, tierId, video) {
  if (event.kind === 'cardio') return 'gps-check'
  if (video) return 'under-review'
  return needsVideo(event, tierId) ? 'pending-video' : 'accepted-self'
}

/** Structured rejection reasons (§7.8); final list depends on sport experts. */
export const REJECT_REASONS = [
  'Incomplete range of motion', 'Unsuitable camera angle', 'Invalid event standard', 'Inconsistent load evidence', 'Insufficient evidence',
]

/** Owner actions; the rest are reviewer/admin actions (in the prototype: the labelled demo admin). */
export const OWNER_ACTIONS = ['attach', 'appeal', 'withdraw']

const TRANSITIONS = {
  'pending-video': { attach: 'under-review', withdraw: 'withdrawn' },
  'under-review': { approve: 'approved', reject: 'rejected', dispute: 'disputed', withdraw: 'withdrawn' },
  'gps-check': { pass: 'accepted-gps', flag: 'flagged', reject: 'rejected', withdraw: 'withdrawn' },
  flagged: { pass: 'accepted-gps', reject: 'rejected', withdraw: 'withdrawn' },
  rejected: { appeal: 'appeal-pending' },
  disputed: { appeal: 'appeal-pending', withdraw: 'withdrawn' },
  'appeal-pending': { approve: 'approved', pass: 'accepted-gps', reject: 'rejected' },
  approved: { withdraw: 'withdrawn' },
  'accepted-self': { attach: 'under-review', withdraw: 'withdrawn' },
  'accepted-gps': { withdraw: 'withdrawn' },
}

/** Actions allowed from a status, for this event kind (cardio is passed, strength approved). */
export function actionsFor(mark, event) {
  return Object.keys(TRANSITIONS[mark.status] ?? {})
    .filter(a => (event.kind === 'cardio' ? a !== 'approve' && a !== 'attach' && a !== 'dispute' : a !== 'pass' && a !== 'flag'))
}

/**
 * Next mark after `action`; every transition records actor, time, reason and rule version. Throws if not allowed.
 * @param {{ actor: string, at: string, reason?: string | null }} who
 */
export function transition(mark, event, action, who) {
  const { actor, at, reason = null } = who
  if (!actionsFor(mark, event).includes(action)) throw new Error(`Can't ${action} a ${mark.status} mark`)
  if (action === 'reject' && !REJECT_REASONS.includes(reason)) throw new Error('Pick a reason')
  const status = TRANSITIONS[mark.status][action]
  return { ...mark, status, video: mark.video || action === 'attach', history: [...mark.history, { status, at, actor, reason, version: STANDARDS_VERSION }] }
}

/** A source result already in competition (anything but withdrawn) can't be submitted again. */
export const alreadySubmitted = (marks, entryId, eventId) =>
  marks.some(m => m.sourceId === entryId && m.eventId === eventId && m.status !== 'withdrawn')

// ---- Leaderboards (§7.9) ------------------------------------------------------------------

/**
 * One board: official marks of an event/division (+ category for strength), filtered by scope, verification and period;
 * best mark per athlete; shared positions on ties (1, 1, 3: a reversible demo policy, not a sporting rule).
 * entries: BoardEntry[]; f: { eventId, division, category, scope: friends|global|territorial, territory: { country, city },
 *   verifiedOnly, period: lifetime|month, monthStart: ymd }
 * → [{ ...entry, position, tier }]
 */
export function leaderboard(entries, f) {
  const event = eventOf(f.eventId)
  if (!event) return []
  const pool = entries.filter(e =>
    e.eventId === event.id && e.division === f.division && (event.kind === 'cardio' || e.category === f.category)
    && OFFICIAL.includes(e.status) && (!f.verifiedOnly || e.status !== 'accepted-self')
    && (f.period !== 'month' || e.date >= f.monthStart)
    && (f.scope !== 'friends' || e.followed || e.me)
    && (f.scope !== 'territorial' || (!!e.region && e.region.country === f.territory?.country && (!f.territory.city || e.region.city === f.territory.city))))
  const best = new Map()
  for (const e of pool) if (!best.has(e.athlete.id) || better(event.kind, e, best.get(e.athlete.id))) best.set(e.athlete.id, e)
  const rows = [...best.values()].sort((a, b) => (event.kind === 'strength' ? b.value - a.value : a.value - b.value))
  const group = event.kind === 'cardio' ? groupsOf(event.id, f.division)[0] : groupsOf(event.id, f.division).find(g => g.lower === f.category)
  return rows.map(e => ({ ...e, position: 1 + rows.filter(o => better(event.kind, o, e)).length, tier: group ? tierAt(group, event.kind, e.value) : UNRANKED }))
}

/** "25:00" / "1:02:30" → seconds; null if not a valid h:mm:ss / mm:ss. */
export function parseTime(text) {
  const parts = String(text ?? '').trim().split(':')
  if (parts.length < 2 || parts.length > 3 || parts.some(p => !/^\d+$/.test(p))) return null
  const [h, m, s] = parts.length === 3 ? parts.map(Number) : [0, ...parts.map(Number)]
  if (m > 59 && parts.length === 3) return null
  if (s > 59) return null
  const total = h * 3600 + m * 60 + s
  return total > 0 ? total : null
}

// ponytail: assert self-check (brief §7.6, §7.12 examples); becomes a unit test when tests land.
{
  const fail = msg => { throw new Error(`rankeds: ${msg}`) }
  const strength = GROUPS.filter(g => g.lower != null)
  if (strength.length * 5 !== 665 || (GROUPS.length - strength.length) * 5 !== 100) fail('expected 765 threshold records')
  if (EVENTS.length !== 21 || new Set(EVENTS.map(e => e.discipline)).size !== 5) fail('expected 21 events in 5 disciplines')
  if (new Set(GROUPS.map(g => `${g.eventId}|${g.division}|${g.lower}`)).size !== GROUPS.length) fail('duplicate group key')
  for (const e of EVENTS) for (const d of DIVISIONS) {
    const gs = groupsOf(e.id, d)
    if (!gs.length) fail(`missing ${e.id} ${d}`)
    if (e.kind === 'strength' && (gs[0].lower !== 0 || gs.at(-1).upper != null || gs.some((g, i) => i && g.lower !== gs[i - 1].upper))) fail(`categories ${e.id} ${d}`)
    for (const g of gs) if (g.thresholds.length !== 5 || g.thresholds.some((t, i) => i && (e.kind === 'strength' ? t < g.thresholds[i - 1] : t >= g.thresholds[i - 1]))) fail(`not monotonic ${e.id} ${d}`)
  }
  const pull = v => potentialTier({ eventId: 'weighted-pull-up', division: 'Male', bodyweightKg: 84, value: v })
  if (pull(55).tier.id !== 'gold' || pull(55).next.gap !== 2.5) fail('84 kg / 55 kg should be Gold, 2.5 to Diamond')
  if (pull(57.5).tier.id !== 'diamond' || pull(57.5).next.gap !== 27.5) fail('57.5 kg should be Diamond')
  if (pull(12.49).tier.id !== 'initiate' || pull(12.5).tier.id !== 'bronze') fail('Bronze equality')
  if (pull(85).tier.id !== 'titan' || pull(85).next !== null) fail('Titan has no next tier')
  if (categoryLabel(groupOf('weighted-pull-up', 'Male', 82.5)) !== '>75–82.5 kg' || categoryLabel(groupOf('weighted-pull-up', 'Male', 82.5001)) !== '>82.5–90 kg') fail('category bounds')
  if (categoryLabel(groupOf('weighted-pull-up', 'Male', 500)) !== '>110 kg') fail('open class')
  const run = v => potentialTier({ eventId: 'run-5k', division: 'Male', value: v }).tier.id
  if (run(2100) !== 'bronze' || run(2101) !== 'initiate') fail('5k 35:00 is Bronze, 35:01 is not')
  if (!potentialTier({ eventId: 'run-5k', division: 'Male', value: 0 }).error) fail('invalid time accepted')
  if (parseTime('35:00') !== 2100 || parseTime('1:02:03') !== 3723 || parseTime('5:61') !== null || parseTime('abc') !== null) fail('parseTime')
  const found = candidates([{ id: 'j', date: '2026-01-01', title: 'x', sport: 'strength', exercises: [
    { name: 'Pull Ups', sets: [{ externalLoadKg: 20, reps: 3, completed: true }, { externalLoadKg: 40, reps: 1, completed: false }] },
    { name: 'Incline Bench Press', sets: [{ externalLoadKg: 80, reps: 5, completed: true }] },
  ] }, { id: 'r', date: '2026-01-01', title: 'y', sport: 'running', distanceKm: 5, elapsedSec: 1500 }])
  if (found.length !== 1 || found[0].value !== 20) fail('candidates: completed sets only, no variants, no manual cardio')
  const ev = eventOf('weighted-pull-up')
  const mk = { status: initialStatus(ev, 'diamond', false), history: [], video: false }
  if (mk.status !== 'pending-video' || initialStatus(ev, 'gold', false) !== 'accepted-self') fail('initial status')
  if (transition(transition(mk, ev, 'attach', { actor: 'You', at: 'now' }), ev, 'approve', { actor: 'Admin', at: 'now' }).status !== 'approved') fail('attach → approve')
  let threw = false
  try { transition(mk, ev, 'approve', { actor: 'Admin', at: 'now' }) } catch { threw = true }
  if (!threw) fail('pending video must not be approvable')
  const a = (id, value, status = 'approved', extra = {}) => ({ athlete: { id }, eventId: 'run-5k', division: 'Male', category: null, value, status, date: '2026-01-10', ...extra })
  const board = leaderboard([a('x', 1500), a('y', 1500), a('z', 1600), a('x', 1700), a('w', 1400, 'accepted-self'), a('v', 1300, 'under-review')],
    { eventId: 'run-5k', division: 'Male', scope: 'global', period: 'lifetime' })
  if (board.map(r => r.position).join() !== '1,2,2,4' || board.length !== 4) fail('board: best per athlete, shared ranks, official only')
  if (leaderboard([a('w', 1400, 'accepted-self'), a('x', 1500)], { eventId: 'run-5k', division: 'Male', verifiedOnly: true }).length !== 1) fail('verified-only')
  const ranks = eventRanks([
    { eventId: 'weighted-pull-up', division: 'Male', bodyweightKg: 84, value: 55, status: 'approved' },
    { eventId: 'weighted-pull-up', division: 'Male', bodyweightKg: 84, value: 60, status: 'under-review' },
  ])
  if (ranks[0].official.tier.id !== 'gold' || ranks[0].pending.tier.id !== 'diamond') fail('pending must not replace official')
}
