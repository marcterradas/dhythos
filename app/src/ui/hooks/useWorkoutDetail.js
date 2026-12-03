import { useCallback, useMemo, useState } from 'react'
import { Share } from 'react-native'
import { router } from 'expo-router'
import { api } from '@/api'
import { useLoad } from '@/ui/hooks/useLoad'
import { comparison, percentOfBest, volumeByExercise } from 'shared/domain/workoutCharts'
import { SATISFACTION } from 'shared/domain/session'
import { formatMinutes } from 'shared/domain/journal'
import { sportOf } from 'shared/domain/catalog'
import { parseYmd } from 'shared/domain/dates'
import { candidates } from 'shared/domain/rankeds'
import { kg, longDate, setLabel, signed } from '@/ui/format'

async function loadDetail(id) {
  const [entry, history] = await Promise.all([api.getJournalEntry(id), api.getJournal()])
  return { entry, history }
}

/** Entry + history → everything the detail screen renders, display-ready. Pure: unit-test this. */
export function buildDetail(entry, history) {
  const exercises = entry.exercises ?? []
  const volume = volumeByExercise(entry)
  const compare = comparison(entry, history)
  const best = percentOfBest(entry, history)
  const sets = exercises.reduce((a, x) => a + x.sets.length, 0)
  return {
    title: entry.title,
    sub: [
      longDate(parseYmd(entry.date)),
      sportOf(entry.sport)?.label ?? entry.sport,
      entry.source === 'manual' && 'Manual',
    ]
      .filter(Boolean)
      .join(' · '),
    stats: [
      entry.durationMin && ['Time', formatMinutes(entry.durationMin)],
      sets > 0 && ['Sets', sets],
      entry.volumeKg && ['Volume', kg(entry.volumeKg)],
      entry.distanceKm && ['Distance', `${entry.distanceKm} km`],
    ],
    prs: best.some(b => b.status === 'pr')
      ? `New best: ${best
          .filter(b => b.status === 'pr')
          .map(b => b.name)
          .join(', ')}`
      : null,
    exercises: exercises.map(x => ({
      name: x.name,
      sets: x.sets.map(s => [setLabel(s, x.mode), s.rpe != null && `@${s.rpe}`].filter(Boolean).join(' ')).join('   '),
    })),
    rankeds: candidates([entry], false).length
      ? {
          video: !!entry.video,
          text: entry.video
            ? 'Video attached: this workout counts for Rankeds.'
            : 'Attach a video of the effort so this workout counts for Rankeds.',
          action: entry.video ? 'Remove video' : 'Attach video',
        }
      : null,
    felt: entry.satisfaction ? `Felt: ${SATISFACTION[entry.satisfaction - 1]}` : null,
    hasPrivate: !!(entry.satisfaction || entry.notes),
    note: entry.notes || null,
    charts: exercises.length > 0 && {
      volume: {
        bars: volume.bars.map(b => ({ label: b.name, value: kg(b.value), pct: b.pct })),
        reps: volume.reps.map(r => ({ label: r.name, value: `${r.value} reps` })),
        other: volume.other.join(', '),
      },
      compare: {
        caption:
          compare.basis === 'template'
            ? `Same routine on ${longDate(parseYmd(compare.previousDate))}. Bottom bar = then.`
            : 'Each exercise vs its last session. Bottom bar = then.',
        rows: compare.rows.map(r => ({
          label: r.name,
          value:
            r.previous == null
              ? 'New exercise'
              : `${signed(r.delta, ' kg')}${r.pct != null ? ` (${signed(r.pct, '%')})` : ''}`,
          pct: r.currentPct,
          secondaryPct: r.previous == null ? undefined : r.previousPct,
        })),
      },
      best: best.map(b => ({
        label: b.name,
        value: b.status === 'first' ? 'First record' : `${b.pct}%`,
        pct: b.status === 'first' ? 0 : b.pct / 100,
        tag: b.status === 'pr' ? 'PR' : null,
        detail:
          b.status === 'first' ? `${b.metric} ${b.value} ${b.unit}` : `${b.metric} ${b.value} of ${b.best} ${b.unit}`,
      })),
    },
  }
}

const shareText = entry =>
  [entry.title, ...(entry.exercises ?? []).map(x => `${x.name}: ${x.sets.length} sets`)].join('\n')

// Completed workout screen: load, derive, and the owner's actions (edit notes, delete with confirm, share).
// Share never includes the private note.
export function useWorkoutDetail(id) {
  const { data, reload } = useLoad(useCallback(() => loadDetail(id), [id]))
  const [form, setForm] = useState(null)
  const [error, setError] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const entry = data?.entry
  const view = useMemo(() => entry && buildDetail(entry, data.history), [entry, data])

  return {
    loading: !data,
    missing: !!data && !entry,
    view,
    form,
    error,
    confirmDelete,
    startEdit: () =>
      setForm({ title: entry.title, notes: entry.notes ?? '', satisfaction: entry.satisfaction ?? null }),
    cancelEdit: () => {
      setForm(null)
      setError(null)
    },
    setField: (k, v) => setForm(f => ({ ...f, [k]: v })),
    feelings: form
      ? SATISFACTION.map((label, i) => ({
          label,
          active: form.satisfaction === i + 1,
          onPress: () => setForm(f => ({ ...f, satisfaction: f.satisfaction === i + 1 ? null : i + 1 })),
        }))
      : [],
    back: () => (router.canGoBack() ? router.back() : router.replace('/journal')),
    saveEdit: async () => {
      if (!form.title.trim()) return setError('Give the session a title.')
      await api.updateJournalEntry(id, form)
      setForm(null)
      setError(null)
      reload()
    },
    askDelete: () => setConfirmDelete(true),
    cancelDelete: () => setConfirmDelete(false),
    remove: async () => {
      await api.deleteJournalEntry(id)
      if (router.canGoBack()) router.back()
      else router.replace('/journal')
    },
    toggleVideo: async () => {
      await api.setEntryVideo(id, !entry.video)
      reload()
    },
    share: () => Share.share({ title: entry.title, message: shareText(entry) }).catch(() => {}),
  }
}
