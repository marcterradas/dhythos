import { useCallback, useMemo, useState } from 'react'
import { Share } from 'react-native'
import { router } from 'expo-router'
import { api } from '@/api'
import { useLoad } from '@/ui/hooks/useLoad'
import { comparison, percentOfBest, volumeByExercise } from 'shared/domain/workoutCharts'
import { formatMinutes } from 'shared/domain/journal'
import { sportOf } from 'shared/domain/catalog'
import { parseYmd } from 'shared/domain/dates'
import { candidates } from 'shared/domain/rankeds'
import { MODES, editLoggedSets, setNumbers } from 'shared/domain/session'
import { colLabel, kg, longDate, setLabel, signed } from '@/ui/format'
import { useT } from '@/ui/i18n'

async function loadDetail(id) {
  const [entry, history] = await Promise.all([api.getJournalEntry(id), api.getJournal()])
  return { entry, history }
}

/** Entry + history → everything the detail screen renders, display-ready. Pure: unit-test this. */
export function buildDetail(entry, history, t) {
  const exercises = entry.exercises ?? []
  const volume = volumeByExercise(entry)
  const compare = comparison(entry, history)
  const best = percentOfBest(entry, history)
  const sets = exercises.reduce((a, x) => a + x.sets.length, 0)
  return {
    title: entry.title,
    sub: [
      longDate(parseYmd(entry.date)),
      sportOf(entry.sport) ? t(`sport.${entry.sport}`) : entry.sport,
      entry.source === 'manual' && t('entry.manual'),
    ]
      .filter(Boolean)
      .join(' · '),
    stats: [
      entry.durationMin && [t('stat.time'), formatMinutes(entry.durationMin)],
      sets > 0 && [t('stat.sets'), sets],
      entry.volumeKg && [t('stat.volume'), kg(entry.volumeKg)],
      entry.distanceKm && [t('stat.distance'), `${entry.distanceKm} km`],
    ],
    prs: best.some(b => b.status === 'pr')
      ? t('session.newBest', {
          names: best
            .filter(b => b.status === 'pr')
            .map(b => b.name)
            .join(', '),
        })
      : null,
    exercises: exercises.map(x => ({
      name: x.name,
      sets: x.sets.map(s => [setLabel(s, x.mode), s.rpe != null && `@${s.rpe}`].filter(Boolean).join(' ')).join('   '),
    })),
    rankeds: candidates([entry], false).length
      ? {
          video: !!entry.video,
          text: t(entry.video ? 'session.videoOn' : 'session.videoOff'),
          action: t(entry.video ? 'session.removeVideo' : 'session.attachVideo'),
        }
      : null,
    felt: entry.satisfaction ? t('session.felt', { felt: t(`felt.${entry.satisfaction}`) }) : null,
    hasPrivate: !!(entry.satisfaction || entry.notes),
    note: entry.notes || null,
    charts: exercises.length > 0 && {
      volume: {
        bars: volume.bars.map(b => ({ label: b.name, value: kg(b.value), pct: b.pct })),
        reps: volume.reps.map(r => ({ label: r.name, value: t('count.reps', { count: r.value }) })),
        other: volume.other.join(', '),
      },
      compare: {
        caption:
          compare.basis === 'template'
            ? t('session.sameRoutine', { date: longDate(parseYmd(compare.previousDate)) })
            : t('session.eachExercise'),
        rows: compare.rows.map(r => ({
          label: r.name,
          value:
            r.previous == null
              ? t('session.newExercise')
              : `${signed(r.delta, ' kg')}${r.pct != null ? ` (${signed(r.pct, '%')})` : ''}`,
          pct: r.currentPct,
          secondaryPct: r.previous == null ? undefined : r.previousPct,
        })),
      },
      best: best.map(b => ({
        label: b.name,
        value: b.status === 'first' ? t('session.firstRecord') : `${b.pct}%`,
        pct: b.status === 'first' ? 0 : b.pct / 100,
        tag: b.status === 'pr' ? t('table.pr') : null,
        detail: t(b.status === 'first' ? 'session.bestFirst' : 'session.bestOf', {
          metric: t(`session.metric.${b.metric}`),
          value: b.value,
          best: b.best,
          unit: b.unit,
        }),
      })),
    },
  }
}

const shareText = (entry, t) =>
  [
    entry.title,
    ...(entry.exercises ?? []).map(x =>
      t('workout.shareLine', { name: x.name, sets: t('count.sets', { count: x.sets.length }) }),
    ),
  ].join('\n')

const show = v => (v == null ? '' : String(v))

/** Edit form rows: one per exercise, its sets as inputs per mode field, errors from editLoggedSets. */
function setRows(exercises, setErrors, edit, t) {
  return exercises.map((x, xi) => {
    const numbers = setNumbers(x.sets)
    return {
      key: x.id ?? `${xi}`,
      name: x.name,
      columns: MODES[x.mode].map(f => ({ key: f, label: colLabel(f, x.mode) })),
      sets: x.sets.map((s, si) => {
        const err = setErrors[s.id] ?? {}
        const first = Object.values(err)[0]
        return {
          key: s.id,
          n: numbers[si],
          inputs: MODES[x.mode].map(f => ({
            key: f,
            value: show(s[f]),
            onChange: v => edit(xi, sets => sets.map((y, j) => (j === si ? { ...y, [f]: v } : y))),
            keyboard: f === 'reps' ? 'number-pad' : 'decimal-pad',
            a11y: t('card.inputA11y', { n: numbers[si], field: colLabel(f, x.mode) }),
          })),
          remove: () => edit(xi, sets => sets.filter((_, j) => j !== si)),
          removeA11y: t('session.removeSet', { n: numbers[si], name: x.name }),
          error: first ? t(`error.set.${first}`) : null,
        }
      }),
    }
  })
}

// Completed workout screen: load, derive, and the owner's actions (edit title/notes/feeling/sets, delete with confirm,
// share). Edited sets are re-validated; an exercise left without sets disappears. Share never includes the private note.
export function useWorkoutDetail(id) {
  const t = useT()
  const { data, reload } = useLoad(useCallback(() => loadDetail(id), [id]))
  const [form, setForm] = useState(null)
  const [error, setError] = useState(null)
  const [setErrors, setSetErrors] = useState({})
  const [confirmDelete, setConfirmDelete] = useState(false)
  const entry = data?.entry
  const view = useMemo(() => entry && buildDetail(entry, data.history, t), [entry, data, t])

  return {
    loading: !data,
    missing: !!data && !entry,
    view,
    form,
    error,
    confirmDelete,
    startEdit: () =>
      setForm({
        title: entry.title,
        notes: entry.notes ?? '',
        satisfaction: entry.satisfaction ?? null,
        exercises: entry.exercises ?? [],
      }),
    cancelEdit: () => {
      setForm(null)
      setError(null)
      setSetErrors({})
    },
    setRows: form
      ? setRows(
          form.exercises,
          setErrors,
          (xi, fn) =>
            setForm(f => ({ ...f, exercises: f.exercises.map((x, i) => (i === xi ? { ...x, sets: fn(x.sets) } : x)) })),
          t,
        )
      : [],
    setField: (k, v) => setForm(f => ({ ...f, [k]: v })),
    feelings: form
      ? [1, 2, 3, 4, 5].map((n, i) => ({
          label: t(`felt.${n}`),
          active: form.satisfaction === i + 1,
          onPress: () => setForm(f => ({ ...f, satisfaction: f.satisfaction === i + 1 ? null : i + 1 })),
        }))
      : [],
    back: () => (router.canGoBack() ? router.back() : router.replace('/journal')),
    saveEdit: async () => {
      const sets = editLoggedSets(form.exercises)
      setSetErrors(sets.errors)
      if (!form.title.trim()) return setError(t('error.entry.title.required'))
      if (Object.keys(sets.errors).length) return
      await api.updateJournalEntry(id, { ...form, exercises: entry.exercises ? form.exercises : undefined })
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
    share: () => Share.share({ title: entry.title, message: shareText(entry, t) }).catch(() => {}),
  }
}
